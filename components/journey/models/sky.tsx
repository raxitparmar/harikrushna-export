"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { Sky } from "three/examples/jsm/objects/Sky.js";

import { useJourney } from "../context";
import { Box, COL, GEO, mat } from "../kit";
import { waterNormalTexture } from "../realism";
import { COAST_X, SEA_Y } from "../timeline";

// Atmospheric haze at the horizon: day → golden hour as the ship heads out.
export const HAZE_DAY = new THREE.Color("#d3d9d8");
export const HAZE_EVE = new THREE.Color("#e2b893");

export const SUN_DIR = new THREE.Vector3(-0.72, 0.5, 0.42).normalize();

// ---------------------------------------------------------------- physical sky + image-based lighting

/** three.js physical sky (Preetham scattering + procedural clouds) with a haze band that matches the fog. */
function makeSky(forEnv: boolean) {
  const sky = new Sky();
  const m = sky.material as THREE.ShaderMaterial;
  m.uniforms.uGain = { value: 1 };
  m.uniforms.uHaze = { value: new THREE.Color() };
  m.fragmentShader = m.fragmentShader
    .replace("uniform float time;", "uniform float time;\nuniform float uGain;\nuniform vec3 uHaze;")
    .replace(
      "gl_FragColor = vec4( texColor, 1.0 );",
      `texColor *= uGain;
      float hazeK = 1.0 - smoothstep( -0.02, 0.12, direction.y );
      texColor = mix( texColor, uHaze, hazeK );
      gl_FragColor = vec4( texColor, 1.0 );`,
    );
  m.uniforms.cloudCoverage.value = forEnv ? 0 : 0.34;
  m.uniforms.cloudDensity.value = 0.55;
  m.uniforms.cloudElevation.value = 0.55;
  m.uniforms.cloudScale.value = 0.00018;
  m.uniforms.cloudSpeed.value = 0.00003;
  sky.scale.setScalar(forEnv ? 60 : 1000);
  sky.frustumCulled = false;
  sky.renderOrder = -10;
  return sky;
}

const SKY_GAIN = 0.62;

function setSkyUniforms(m: THREE.ShaderMaterial, sun: THREE.Vector3, sunset: number, haze: THREE.Color) {
  const u = m.uniforms;
  u.sunPosition.value.copy(sun);
  u.turbidity.value = THREE.MathUtils.lerp(2.4, 4.6, sunset);
  u.rayleigh.value = THREE.MathUtils.lerp(1.05, 2.1, sunset);
  u.mieCoefficient.value = THREE.MathUtils.lerp(0.0045, 0.0075, sunset);
  u.mieDirectionalG.value = THREE.MathUtils.lerp(0.78, 0.86, sunset);
  u.uGain.value = SKY_GAIN;
  u.uHaze.value.copy(haze);
}

/**
 * Renders the sky and keeps `scene.environment` (reflections + ambient light)
 * baked from the same sky, re-baking only when the sun moves.
 */
export function SkyDome() {
  const { state, calm } = useJourney();
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera);
  const sky = useMemo(() => makeSky(false), []);
  const env = useMemo(() => {
    const envScene = new THREE.Scene();
    const envSky = makeSky(true);
    envScene.add(envSky);
    // the ground bounces warm, dim light back up
    const ground = new THREE.Mesh(new THREE.CircleGeometry(400, 32), new THREE.MeshBasicMaterial({ color: "#6f7550" }));
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -4;
    envScene.add(ground);
    return { scene: envScene, sky: envSky };
  }, []);
  const pmrem = useMemo(() => new THREE.PMREMGenerator(gl), [gl]);
  const baked = useRef<{ rt: THREE.WebGLRenderTarget | null; sun: THREE.Vector3; at: number }>({ rt: null, sun: new THREE.Vector3(), at: -1 });
  const tmp = useMemo(() => ({ sun: new THREE.Vector3(), haze: new THREE.Color() }), []);

  useEffect(
    () => () => {
      baked.current.rt?.dispose();
      pmrem.dispose();
    },
    [pmrem],
  );

  useFrame(({ clock }, dt) => {
    sky.position.copy(camera.position);
    tmp.sun.set(state.sun[0], state.sun[1], state.sun[2]).normalize();
    tmp.haze.copy(HAZE_DAY).lerp(HAZE_EVE, state.sunset);
    const m = sky.material as THREE.ShaderMaterial;
    setSkyUniforms(m, tmp.sun, state.sunset, tmp.haze);
    if (!calm) m.uniforms.time.value += dt;
    if (scene.fog) scene.fog.color.copy(tmp.haze);

    const b = baked.current;
    const t = clock.elapsedTime;
    if (!b.rt || (b.sun.angleTo(tmp.sun) > 0.004 && t - b.at > 0.12)) {
      setSkyUniforms(env.sky.material as THREE.ShaderMaterial, tmp.sun, state.sunset, tmp.haze);
      const rt = pmrem.fromScene(env.scene, 0, 0.1, 500, { size: 128 });
      scene.environment = rt.texture;
      b.rt?.dispose();
      b.rt = rt;
      b.sun.copy(tmp.sun);
      b.at = t;
    }
  });
  return <primitive object={sky} />;
}

// ---------------------------------------------------------------- ocean

export function Ocean() {
  const { calm } = useJourney();
  const uniforms = useMemo(() => ({ uTime: { value: 0 } }), []);
  const material = useMemo(() => {
    const m = new THREE.MeshStandardMaterial({
      color: "#0d4556",
      roughness: 0.2,
      metalness: 0,
      normalMap: waterNormalTexture(),
      normalScale: new THREE.Vector2(0.14, 0.14),
    });
    m.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = uniforms.uTime;
      // long ocean swell in the geometry; the short chop lives in the ripple normals
      const waves = /* glsl */ `
        uniform float uTime;
        varying float vWaveH;
        varying vec2 vSeaXZ;
        float waveH(vec2 p, out vec2 grad) {
          float h = 0.0; grad = vec2(0.0);
          vec4 W[3];
          W[0] = vec4(0.82, 0.57, 0.095, 0.32); // dir.x, dir.y, k, amp
          W[1] = vec4(-0.45, 0.89, 0.16, 0.16);
          W[2] = vec4(0.3, -0.95, 0.055, 0.22);
          for (int i = 0; i < 3; i++) {
            vec2 d = normalize(W[i].xy);
            float k = W[i].z; float a = W[i].w;
            float ph = dot(d, p) * k + uTime * sqrt(9.8 * k);
            h += a * sin(ph);
            grad += a * k * cos(ph) * d;
          }
          return h;
        }`;
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", `#include <common>\n${waves}`)
        .replace(
          "#include <beginnormal_vertex>",
          `vec4 wWorld = modelMatrix * vec4(position, 1.0);
           vec2 wGrad; float wH = waveH(wWorld.xz, wGrad);
           vSeaXZ = wWorld.xz;
           vec3 wN = normalize(vec3(-wGrad.x, 1.0, -wGrad.y));
           vec3 objectNormal = vec3(wN.x, -wN.z, wN.y);
           #ifdef USE_TANGENT
             vec3 objectTangent = vec3( tangent.xyz );
           #endif`,
        )
        .replace("#include <begin_vertex>", `vec3 transformed = vec3(position); transformed.z += wH; vWaveH = wH;`);
      shader.fragmentShader = shader.fragmentShader
        .replace("#include <common>", `#include <common>\nuniform float uTime;\nvarying float vWaveH;\nvarying vec2 vSeaXZ;`)
        .replace(
          "#include <color_fragment>",
          `#include <color_fragment>
           // turquoise shallows along the coast and quay
           float shallow = 1.0 - smoothstep(6.0, 80.0, vSeaXZ.x - ${COAST_X.toFixed(1)});
           diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.05, 0.27, 0.25), shallow * 0.6);
           diffuseColor.rgb *= mix(0.88, 1.1, smoothstep(-0.4, 0.4, vWaveH));`,
        )
        .replace(
          "#include <normal_fragment_maps>",
          `{
             vec2 sUv = vSeaXZ;
             vec3 r1 = texture2D( normalMap, sUv / 46.0 + vec2( uTime * 0.016, uTime * 0.010 ) ).xyz * 2.0 - 1.0;
             vec3 r2 = texture2D( normalMap, sUv / 19.0 + vec2( -uTime * 0.012, uTime * 0.019 ) ).xyz * 2.0 - 1.0;
             vec3 r3 = texture2D( normalMap, sUv / 170.0 + vec2( uTime * 0.005, -uTime * 0.003 ) ).xyz * 2.0 - 1.0;
             float far = smoothstep( 120.0, 900.0, length( vViewPosition ) );
             vec2 chop = ( r1.xy + r2.xy * 0.6 + r3.xy * 0.35 ) * normalScale * mix( 1.0, 0.35, far );
             normal = normalize( tbn * normalize( vec3( chop, 1.0 ) ) );
           }`,
        );
    };
    return m;
  }, [uniforms]);
  useFrame((_, dt) => {
    if (!calm) uniforms.uTime.value += dt;
  });
  return (
    <mesh material={material} rotation={[-Math.PI / 2, 0, 0]} position={[560, SEA_Y, -420]} receiveShadow>
      <planeGeometry args={[2400, 2000, 300, 250]} />
    </mesh>
  );
}

// ---------------------------------------------------------------- cargo plane

export function CargoPlane() {
  const { state } = useJourney();
  const ref = useRef<THREE.Group>(null);
  useFrame(() => {
    const p = state.plane;
    const g = ref.current;
    if (!g) return;
    g.visible = p.visible;
    g.position.set(p.x, p.y, p.z);
    g.rotation.set(p.bank, p.yaw, 0.05, "YXZ");
  });
  const white = mat("#f4f5f3", { rough: 0.45, metal: 0.1 });
  const grey = mat("#9aa3a7", { rough: 0.5, metal: 0.3 });
  const trail = useMemo(() => new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.35, depthWrite: false }), []);
  return (
    <group ref={ref} visible={false} scale={1.3}>
      <mesh geometry={GEO.sphere} material={white} scale={[26, 3.6, 3.6]} />
      <Box m={white} s={[7, 0.45, 34]} position={[1, -0.6, 0]} rotation={[0, 0.0, 0]} />
      <Box m={white} s={[4, 0.35, 12]} position={[-11.5, 0.6, 0]} />
      <Box c={COL.saffron} rough={0.5} s={[4.8, 6, 0.4]} position={[-11.6, 3.2, 0]} rotation={[0, 0, 0.35]} />
      <Box c={COL.green700} rough={0.5} s={[22, 0.5, 3.66]} position={[0.5, -1.2, 0]} shadow={false} />
      <Box c={COL.glass} metal={0.4} rough={0.2} s={[1.6, 0.6, 2.2]} position={[11.6, 0.9, 0]} shadow={false} />
      {[-11, -6, 6, 11].map((z) => (
        <mesh key={z} geometry={GEO.cyl} material={grey} position={[2.6, -1.8, z]} rotation={[0, 0, Math.PI / 2]} scale={[1.3, 3.4, 1.3]} />
      ))}
      {[-11, -6, 6, 11].map((z) => (
        <mesh key={`t${z}`} geometry={GEO.cylLow} material={trail} position={[-38, -1.8, z]} rotation={[0, 0, Math.PI / 2]} scale={[0.5, 76, 0.5]} />
      ))}
    </group>
  );
}
