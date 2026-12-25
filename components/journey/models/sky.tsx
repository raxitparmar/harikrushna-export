"use client";

import { useCallback, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { Sky } from "three/examples/jsm/objects/Sky.js";

import { useJourney } from "../context";
import { photos, SKY_PHOTO } from "../photos";
import { SEA_TIME, SWELL_GLSL, waterNormalTexture } from "../realism";
import { COAST_X, SEA_Y, SUN_DAY, SUN_DUSK } from "../timeline";

// Haze at the horizon, matched to the bottom of the sky photographs: day → evening as the ship heads
// out → golden hour, gold around the sun and dusty rose away from it.
const HAZE_DAY = new THREE.Color("#d9e2e6");
const HAZE_EVE = new THREE.Color("#e2d3c4");
const HAZE_DUSK = new THREE.Color("#c9ab95");
const HAZE_DUSK_SUN = new THREE.Color("#ffdf9b");

export const SUN_DIR = new THREE.Vector3(...SUN_DAY).normalize();

// ---------------------------------------------------------------- physical sky + image-based lighting

/**
 * Horizon haze shared by the sky and the sea, so the two dissolve into each other without a line.
 * The colours are display values: fog is mixed in after tone mapping, so the sky has to do the same.
 */
const HORIZON = {
  uDusk: { value: 0 },
  uSunAz: { value: new THREE.Vector2(1, 0) },
  uHaze: { value: new THREE.Color() },
  uHazeSun: { value: new THREE.Color() },
};
const HORIZON_GLSL = /* glsl */ `
  uniform float uDusk;
  uniform vec2 uSunAz;
  uniform vec3 uHaze;
  uniform vec3 uHazeSun;
  vec3 horizonHaze( vec2 xz ) {
    float a = clamp( dot( normalize( xz ), uSunAz ), 0.0, 1.0 );
    return mix( uHaze, uHazeSun, a * a * a * a );
  }
`;

const azimuth = (x: number, z: number) => Math.atan2(z, x) / (Math.PI * 2) + 0.5;

/**
 * The visible sky: two photographed panoramas, each turned so that its sun stands where the scene's
 * does. Shown as they are, without tone mapping.
 */
function makePhotoSky() {
  const m = new THREE.ShaderMaterial({
    uniforms: {
      ...HORIZON,
      uDay: { value: photos.skyDay },
      uDuskSky: { value: photos.skyDusk },
      uYaw: { value: new THREE.Vector2(SKY_PHOTO.sunU - azimuth(SUN_DAY[0], SUN_DAY[2]), SKY_PHOTO.sunU - azimuth(SUN_DUSK[0], SUN_DUSK[2])) },
      uDrift: { value: 0 },
      uSunset: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main() {
        vDir = position;
        // centred on the camera, at the far plane
        gl_Position = ( projectionMatrix * vec4( mat3( viewMatrix ) * position, 1.0 ) ).xyww;
      }`,
    fragmentShader: /* glsl */ `
      varying vec3 vDir;
      uniform sampler2D uDay;
      uniform sampler2D uDuskSky;
      uniform vec2 uYaw;
      uniform float uDrift;
      uniform float uSunset;
      ${HORIZON_GLSL}
      const float LOW = ${SKY_PHOTO.low.toFixed(1)};
      const float HIGH = ${SKY_PHOTO.high.toFixed(1)};
      void main() {
        vec3 dir = normalize( vDir );
        float elevation = degrees( asin( clamp( dir.y, -1.0, 1.0 ) ) );
        float v = 1.0 - ( elevation - LOW ) / ( HIGH - LOW );
        float u = atan( dir.z, dir.x ) / 6.2831853 + 0.5;
        // the photos stop at 50°: settle into a plain blue above
        float top = smoothstep( HIGH - 12.0, HIGH - 1.0, elevation );
        vec3 haze = horizonHaze( dir.xz );
        vec3 day = mix( texture2D( uDay, vec2( u + uYaw.x + uDrift, v ) ).rgb, vec3( 0.50, 0.70, 0.89 ), top );
        day = mix( day, day * vec3( 1.04, 0.97, 0.90 ), uSunset );
        vec3 dusk = mix( texture2D( uDuskSky, vec2( u + uYaw.y, v ) ).rgb, vec3( 0.56, 0.62, 0.71 ), top );
        vec3 sky = mix( day, dusk, uDusk );
        // a touch more colour, in step with the grade on the lit scene (scene.tsx)
        sky = mix( vec3( dot( sky, vec3( 0.2126, 0.7152, 0.0722 ) ) ), sky, 1.1 );
        gl_FragColor = vec4( mix( sky, haze, 1.0 - smoothstep( -0.2, mix( 4.0, 2.6, uDusk ), elevation ) ), 1.0 );
      }`,
    side: THREE.BackSide,
    depthWrite: false,
    toneMapped: false,
    fog: false,
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 24), m);
  mesh.frustumCulled = false;
  mesh.renderOrder = -10;
  return mesh;
}

/**
 * The sky that lights the scene: three.js' physical sky (Preetham scattering), which has the real
 * brightness range a photo lacks, easing into a painted golden hour. Only ever rendered into the
 * environment map.
 */
function makeLightingSky() {
  const sky = new Sky();
  const m = sky.material as THREE.ShaderMaterial;
  m.uniforms.uGain = { value: 1 };
  Object.assign(m.uniforms, HORIZON);
  m.fragmentShader = m.fragmentShader
    .replace("uniform float time;", `uniform float time;\nuniform float uGain;\n${HORIZON_GLSL}`)
    .replace("gl_FragColor = vec4( texColor, 1.0 );", "gl_FragColor = vec4( texColor * uGain, 1.0 );")
    .replace(
      "#include <colorspace_fragment>",
      `#include <colorspace_fragment>
      float up = max( direction.y, 0.0 );
      float toSun = max( cosTheta, 0.0 );
      vec3 haze = horizonHaze( direction.xz );
      // gold → peach → lilac → blue, with the sun glowing through
      vec3 dusk = mix( haze, vec3( 0.97, 0.78, 0.64 ), smoothstep( 0.0, 0.09, up ) );
      dusk = mix( dusk, vec3( 0.80, 0.77, 0.82 ), smoothstep( 0.05, 0.24, up ) );
      dusk = mix( dusk, vec3( 0.47, 0.62, 0.78 ), smoothstep( 0.18, 0.6, up ) );
      dusk = mix( dusk, vec3( 1.0, 0.85, 0.58 ), 0.7 * pow( toSun, 36.0 ) );
      dusk = mix( dusk, vec3( 1.0, 0.94, 0.76 ), 0.9 * pow( toSun, 420.0 ) );
      // display colours → light
      dusk = pow( dusk, vec3( 2.2 ) ) * 1.15;
      haze = pow( haze, vec3( 2.2 ) );
      float hazeK = 1.0 - smoothstep( -0.02, 0.12, direction.y );
      gl_FragColor.rgb = mix( mix( gl_FragColor.rgb, haze, hazeK ), dusk, uDusk );`,
    );
  m.uniforms.cloudCoverage.value = 0;
  sky.scale.setScalar(60);
  sky.frustumCulled = false;
  return sky;
}

const SKY_GAIN = 0.62;

/** Horizon colours for this moment; returns the fog colour (linear) in `haze`. */
function setHorizon(sun: THREE.Vector3, sunset: number, dusk: number, haze: THREE.Color) {
  haze.copy(HAZE_DAY).lerp(HAZE_EVE, sunset).lerp(HAZE_DUSK, dusk);
  HORIZON.uDusk.value = dusk;
  HORIZON.uSunAz.value.set(sun.x, sun.z).normalize();
  HORIZON.uHazeSun.value.copy(haze).lerp(HAZE_DUSK_SUN, dusk).convertLinearToSRGB();
  HORIZON.uHaze.value.copy(haze).convertLinearToSRGB();
}

function setSkyUniforms(m: THREE.ShaderMaterial, sun: THREE.Vector3, sunset: number) {
  const u = m.uniforms;
  u.sunPosition.value.copy(sun);
  u.turbidity.value = THREE.MathUtils.lerp(2.4, 4.6, sunset);
  u.rayleigh.value = THREE.MathUtils.lerp(1.05, 2.1, sunset);
  u.mieCoefficient.value = THREE.MathUtils.lerp(0.0045, 0.0075, sunset);
  u.mieDirectionalG.value = THREE.MathUtils.lerp(0.78, 0.86, sunset);
  u.uGain.value = SKY_GAIN;
}

/**
 * Renders the sky and keeps `scene.environment` (reflections + ambient light)
 * baked from the same sky, re-baking only when the sun moves.
 */
export function SkyDome() {
  const { state, calm } = useJourney();
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const sky = useMemo(makePhotoSky, []);
  const env = useMemo(() => {
    const envScene = new THREE.Scene();
    const envSky = makeLightingSky();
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

  const bake = useCallback(
    (sunset: number, at: number) => {
      const b = baked.current;
      const m = env.sky.material as THREE.ShaderMaterial;
      setSkyUniforms(m, tmp.sun, sunset);
      m.uniforms.showSunDisc.value = 1 - HORIZON.uDusk.value;
      const rt = pmrem.fromScene(env.scene, 0, 0.1, 500, { size: 128 });
      scene.environment = rt.texture;
      b.rt?.dispose();
      b.rt = rt;
      b.sun.copy(tmp.sun);
      b.at = at;
    },
    [env, pmrem, scene, tmp],
  );

  // First bake on mount, not on the first frame: every lit material compiles against the
  // environment map, so it has to exist before the scene warms its shaders up.
  useEffect(() => {
    tmp.sun.set(state.sun[0], state.sun[1], state.sun[2]).normalize();
    setHorizon(tmp.sun, state.sunset, state.dusk, tmp.haze);
    bake(state.sunset, 0);
    const b = baked.current;
    return () => {
      b.rt?.dispose();
      b.rt = null;
      pmrem.dispose();
    };
  }, [bake, pmrem, state, tmp]);

  useFrame(({ clock }, dt) => {
    tmp.sun.set(state.sun[0], state.sun[1], state.sun[2]).normalize();
    setHorizon(tmp.sun, state.sunset, state.dusk, tmp.haze);
    const u = sky.material.uniforms;
    u.uSunset.value = state.sunset;
    if (!calm) u.uDrift.value -= dt * 0.00006; // clouds crossing about a degree a minute
    if (scene.fog) scene.fog.color.copy(tmp.haze);

    const b = baked.current;
    const t = clock.elapsedTime;
    if (!b.rt || (b.sun.angleTo(tmp.sun) > 0.004 && t - b.at > 0.12)) bake(state.sunset, t);
  });
  return <primitive object={sky} />;
}

// ---------------------------------------------------------------- ocean

export function Ocean() {
  const { calm } = useJourney();
  const material = useMemo(() => {
    const m = new THREE.MeshStandardMaterial({
      color: "#0d4556",
      roughness: 0.2,
      metalness: 0,
      normalMap: waterNormalTexture(),
      normalScale: new THREE.Vector2(0.14, 0.14),
    });
    m.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = SEA_TIME;
      Object.assign(shader.uniforms, HORIZON);
      // long ocean swell in the geometry; the short chop lives in the ripple normals
      const waves = `varying float vWaveH;\nvarying vec2 vSeaXZ;\n${SWELL_GLSL}`;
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
        .replace("#include <common>", `#include <common>\nuniform float uTime;\nvarying float vWaveH;\nvarying vec2 vSeaXZ;\n${HORIZON_GLSL}`)
        // fade into the same horizon the sky paints, brighter towards the sun
        .replace("#include <fog_fragment>", `gl_FragColor.rgb = mix( gl_FragColor.rgb, horizonHaze( vSeaXZ - cameraPosition.xz ), smoothstep( fogNear, fogFar, vFogDepth ) );`)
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
             vec3 r4 = texture2D( normalMap, sUv / 6.3 + vec2( uTime * 0.035, -uTime * 0.028 ) ).xyz * 2.0 - 1.0;
             // ripples smaller than a pixel only speckle: calm them down with distance
             float dist = length( vViewPosition );
             float far = smoothstep( 60.0, 620.0, dist );
             vec2 chop = ( ( r1.xy + r2.xy * 0.6 ) * mix( 1.0, 0.16, far ) + r3.xy * mix( 0.35, 0.22, far ) + r4.xy * 0.75 * ( 1.0 - smoothstep( 25.0, 130.0, dist ) ) ) * normalScale;
             normal = normalize( tbn * normalize( vec3( chop, 1.0 ) ) );
           }`,
        );
    };
    return m;
  }, []);
  useFrame((_, dt) => {
    if (!calm) SEA_TIME.value += dt;
  });
  return (
    <mesh material={material} rotation={[-Math.PI / 2, 0, 0]} position={[560, SEA_Y, -420]} receiveShadow>
      <planeGeometry args={[2400, 2000, 300, 250]} />
    </mesh>
  );
}
