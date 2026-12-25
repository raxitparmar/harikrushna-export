"use client";

import { Children, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import type { MotionValue } from "framer-motion";

import { JourneyContext, type JourneyRefs } from "./context";
import { loadPhotos, photos } from "./photos";
import { cameraAt, computeState, createState, type CameraFrame } from "./timeline";
import { Forklift, HarikrushnaContainer, Truck } from "./models/truck";
import { Breeze, Crops, Ground, Hills, KmStones, Packhouse, PowerLine, RoadsideGrass, RoadSigns, Trees, Turbines, Village } from "./models/landscape";
import { ContainerYard, Crane, LightTowers, Quay } from "./models/port";
import { Gulls, Ship } from "./models/ship";
import { CargoPlane } from "./models/plane";
import { Ocean, SkyDome, SUN_DIR } from "./models/sky";

// start fetching with the code itself, while the entry splash is still playing
if (typeof window !== "undefined") loadPhotos().catch(() => {});

/**
 * Colour grade, done inside three's tone-mapping step (so it costs no extra render pass): the same
 * ACES curve as before, then a little more saturation and a gentle S-curve in display space. Without
 * it the scene read as washed out. The sky photo isn't tone mapped; it gets its own lift in sky.tsx.
 */
const GRADE_SATURATION = 1.18;
const GRADE_CONTRAST = 0.2;
THREE.ShaderChunk.tonemapping_pars_fragment = THREE.ShaderChunk.tonemapping_pars_fragment.replace(
  "vec3 CustomToneMapping( vec3 color ) { return color; }",
  /* glsl */ `vec3 CustomToneMapping( vec3 color ) {
    vec3 c = ACESFilmicToneMapping( color );
    float luma = dot( c, vec3( 0.2126, 0.7152, 0.0722 ) );
    c = max( mix( vec3( luma ), c, ${GRADE_SATURATION.toFixed(2)} ), 0.0 );
    vec3 g = pow( c, vec3( 1.0 / 2.2 ) );
    g = mix( g, g * g * ( 3.0 - 2.0 * g ), ${GRADE_CONTRAST.toFixed(2)} );
    return pow( g, vec3( 2.2 ) );
  }`,
);

const BASE_FOV = 34;
// A strong sun against modest sky fill gives crisp, sunlit contrast; more fill flattens the scene.
const SUN_INTENSITY = 4;
const SKY_FILL = 0.14; // hemisphere light
const ENV_FILL = 0.46; // baked sky environment
const SUN_DAY = new THREE.Color("#ffe4bd");
const SUN_EVE = new THREE.Color("#ffb877");
const SUN_DUSK = new THREE.Color("#ff9d55");

/** How long scene setup may hold the main thread before letting the browser paint (ms). */
const SLICE_MS = 10;

/** Returns a `breathe()` that waits for the next painted frame, but only once a slice is used up. */
function createSlicer() {
  let start = performance.now();
  return async () => {
    if (performance.now() - start < SLICE_MS) return;
    await new Promise<void>((resolve) => requestAnimationFrame(() => setTimeout(resolve, 0)));
    start = performance.now();
  };
}

/**
 * Mounts its children one by one, letting the browser paint in between. Building the whole
 * world in one go blocks the page for most of a second (longer on phones), which froze the
 * entry splash mid-animation.
 */
function Staged({ children, onDone }: { children: ReactNode; onDone: () => void }) {
  const parts = Children.toArray(children);
  const total = parts.length;
  const [count, setCount] = useState(1);
  const [breathe] = useState(createSlicer);
  useEffect(() => {
    let alive = true;
    breathe().then(() => {
      if (!alive) return;
      if (count < total) setCount(count + 1);
      else onDone();
    });
    return () => {
      alive = false;
    };
  }, [count, total, onDone, breathe]);
  return <>{parts.slice(0, count)}</>;
}

/** Waits, without blocking the page, until the GPU has worked through everything queued so far. */
async function gpuIdle(ctx: WebGL2RenderingContext, alive: () => boolean) {
  const sync = ctx.fenceSync(ctx.SYNC_GPU_COMMANDS_COMPLETE, 0);
  if (!sync) return;
  ctx.flush();
  const giveUp = performance.now() + 2000;
  while (alive() && performance.now() < giveUp && ctx.getSyncParameter(sync, ctx.SYNC_STATUS) !== ctx.SIGNALED) {
    await new Promise((resolve) => setTimeout(resolve, 8));
  }
  ctx.deleteSync(sync);
}

/**
 * Compiles shaders in the background and uploads textures in short slices, so the first real
 * frame is cheap. Nothing is drawn until this has finished (see `frameloop` below).
 */
function WarmUp({ onDone }: { onDone: () => void }) {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera);
  useEffect(() => {
    let alive = true;
    const breathe = createSlicer();
    (async () => {
      // the photos sit in shader uniforms, where the search below can't see them
      const textures = new Set<THREE.Texture>(Object.values(photos));
      for (const child of [...scene.children]) {
        // lights come from `scene`; passing one as the object too would count it twice
        if ((child as THREE.Light).isLight) continue;
        gl.compile(child, camera, scene);
        child.traverse((o) => {
          const m = (o as THREE.Mesh).material;
          for (const material of Array.isArray(m) ? m : m ? [m] : []) {
            for (const v of Object.values(material)) {
              if (v instanceof THREE.Texture && v.image && !(v as { isRenderTargetTexture?: boolean }).isRenderTargetTexture) textures.add(v);
            }
          }
        });
        await breathe();
        if (!alive) return;
      }
      for (const t of textures) {
        gl.initTexture(t);
        await breathe();
        if (!alive) return;
      }
      await gl.compileAsync(scene, camera);
      await gpuIdle(gl.getContext() as WebGL2RenderingContext, () => alive);
      // a program's first use reads its uniforms back from the GPU (several ms each); do that
      // here in slices rather than for every program at once in the first frame
      for (const program of gl.info.programs ?? []) {
        if (!alive) return;
        (program as unknown as { getUniforms(): unknown }).getUniforms();
        await breathe();
      }
      if (alive) onDone();
    })();
    return () => {
      alive = false;
    };
  }, [gl, scene, camera, onDone]);
  return null;
}

/** Reports back once the first frame is on screen. */
function FirstFrame({ onDrawn }: { onDrawn: () => void }) {
  const sent = useRef(false);
  useFrame(() => {
    if (sent.current) return;
    sent.current = true;
    requestAnimationFrame(onDrawn);
  });
  return null;
}

/** Lowers the pixel ratio in steps if the device can't keep frames smooth. */
function AdaptiveResolution() {
  const setDpr = useThree((s) => s.setDpr);
  const dpr = useThree((s) => s.viewport.dpr);
  const acc = useRef({ t: 0, n: 0, settle: 1.2 });
  useFrame((_, dt) => {
    const a = acc.current;
    if (dt > 0.25) return; // tab switches, first frames after a pause
    if (a.settle > 0) {
      a.settle -= dt;
      return;
    }
    a.t += dt;
    a.n += 1;
    if (a.t < 1.5) return;
    const fps = a.n / a.t;
    a.t = 0;
    a.n = 0;
    if (fps < 38 && dpr > 0.8) {
      setDpr(Math.max(0.8, Math.round((dpr - 0.25) * 100) / 100));
      a.settle = 1;
    }
  });
  return null;
}

function Rig({ progress, refs }: { progress: MotionValue<number>; refs: JourneyRefs }) {
  const { camera, size, scene } = useThree();
  const sun = useRef<THREE.DirectionalLight>(null);
  const hemi = useRef<THREE.HemisphereLight>(null);
  const smoothP = useRef(progress.get());
  const frame = useMemo<CameraFrame>(() => ({ pos: [0, 0, 0], target: [0, 0, 0], sx: 0, sy: 0 }), []);
  const target = useMemo(() => new THREE.Vector3(), []);
  const sunDir = useMemo(() => SUN_DIR.clone(), []);

  useEffect(() => {
    const light = sun.current;
    if (!light) return;
    scene.add(light.target);
    // the shadow camera also sees layer 1 (shadow-only stand-ins such as tree crowns)
    light.shadow.camera.layers.enable(1);
    return () => {
      scene.remove(light.target);
    };
  }, [scene]);

  useFrame((state, dt) => {
    const goal = progress.get();
    const k = refs.calm ? 1 : 1 - Math.exp(-Math.min(dt, 0.1) * 4.5);
    smoothP.current += (goal - smoothP.current) * k;
    if (Math.abs(goal - smoothP.current) < 1e-5) smoothP.current = goal;
    const p = smoothP.current;

    const s = computeState(refs.state, p, state.clock.elapsedTime, refs.calm);
    const aspect = size.width / Math.max(1, size.height);
    const wide = aspect >= 1.05;
    cameraAt(p, s, frame, !wide);

    const cam = camera as THREE.PerspectiveCamera;
    // keep roughly the same horizontal framing on narrow screens
    const wantH = Math.tan(THREE.MathUtils.degToRad(BASE_FOV / 2)) * 1.6;
    let tanV = Math.tan(THREE.MathUtils.degToRad(BASE_FOV / 2));
    let dolly = 1;
    if (aspect < 1.6) {
      tanV = wantH / aspect;
      const maxTan = Math.tan(THREE.MathUtils.degToRad(29));
      if (tanV > maxTan) {
        dolly = tanV / maxTan;
        tanV = maxTan;
      }
    }
    const fov = THREE.MathUtils.radToDeg(Math.atan(tanV)) * 2;
    target.set(frame.target[0], frame.target[1], frame.target[2]);
    cam.position.set(
      target.x + (frame.pos[0] - target.x) * dolly,
      target.y + (frame.pos[1] - target.y) * dolly,
      target.z + (frame.pos[2] - target.z) * dolly,
    );
    cam.lookAt(target);
    if (Math.abs(cam.fov - fov) > 0.01) cam.fov = fov;

    // push the subject sideways (wide) or up/down (portrait) to leave room for the copy
    const ox = wide ? -frame.sx * size.width : 0;
    const oy = wide ? 0 : frame.sy * size.height;
    cam.setViewOffset(size.width, size.height, ox, oy, size.width, size.height);
    cam.updateProjectionMatrix();

    // sun + shadow frustum follow the subject
    if (sun.current) {
      sunDir.set(s.sun[0], s.sun[1], s.sun[2]);
      sun.current.position.copy(target).addScaledVector(sunDir, 70);
      sun.current.target.position.copy(target);
      sun.current.target.updateMatrixWorld();
      sun.current.color.copy(SUN_DAY).lerp(SUN_EVE, s.sunset).lerp(SUN_DUSK, s.dusk);
      sun.current.intensity = SUN_INTENSITY - s.sunset * 0.9 - s.dusk * 0.7;
      // the low sun stretches the ship's shadow far across the water
      const reach = Math.round(130 + s.dusk * 270);
      const shadowCam = sun.current.shadow.camera;
      if (shadowCam.far !== reach) {
        shadowCam.far = reach;
        shadowCam.updateProjectionMatrix();
      }
    }
    if (hemi.current) hemi.current.intensity = SKY_FILL - s.sunset * 0.06;
    // looking into the low sun, the ship shows its shaded side: let the sky fill it
    scene.environmentIntensity = ENV_FILL - s.sunset * 0.06 + s.dusk * 0.36;
  }, -1);

  const mobile = size.width < 768;
  return (
    <>
      {/* sky + ground fill on top of the baked sky environment */}
      <hemisphereLight ref={hemi} args={["#dcefff", "#7d8a5a", SKY_FILL]} />
      <directionalLight
        ref={sun}
        castShadow
        intensity={SUN_INTENSITY}
        shadow-mapSize={[mobile ? 1024 : 2048, mobile ? 1024 : 2048]}
        shadow-camera-left={-38}
        shadow-camera-right={38}
        shadow-camera-top={38}
        shadow-camera-bottom={-38}
        shadow-camera-near={1}
        shadow-camera-far={130}
        shadow-bias={-0.0003}
        shadow-normalBias={0.035}
        shadow-radius={3}
      />
    </>
  );
}

function World({ progress, calm, onReady }: { progress: MotionValue<number>; calm: boolean; onReady: () => void }) {
  const refs = useMemo<JourneyRefs>(() => ({ state: createState(), calm }), [calm]);
  const [built, setBuilt] = useState(false);
  const onBuilt = useCallback(() => setBuilt(true), []);
  return (
    <JourneyContext.Provider value={refs}>
      <Rig progress={progress} refs={refs} />
      <AdaptiveResolution />
      {/* haze starts further out, so the middle distance stays clear */}
      <fog attach="fog" args={["#f7ead7", 230, 1250]} />
      {built && <WarmUp onDone={onReady} />}
      <Staged onDone={onBuilt}>
        <SkyDome />
        <Ocean />
        <Ground />
        <Hills />
        <Trees />
        <Crops />
        <RoadsideGrass />
        <Breeze />
        <Turbines />
        <Village />
        <KmStones />
        <RoadSigns />
        <PowerLine />
        <Packhouse />
        <Truck />
        <HarikrushnaContainer />
        <Forklift />
        <Quay />
        <Crane live />
        <Crane x={PORT_SIDE} />
        <ContainerYard />
        <LightTowers />
        <Ship />
        <Gulls />
        <CargoPlane />
      </Staged>
    </JourneyContext.Provider>
  );
}

const PORT_SIDE = 240;

export default function JourneyScene({
  progress,
  active,
  calm,
}: {
  progress: MotionValue<number>;
  active: boolean;
  calm: boolean;
}) {
  const [loaded, setLoaded] = useState(false);
  const [ready, setReady] = useState(false);
  const [drawn, setDrawn] = useState(false);
  const onReady = useCallback(() => setReady(true), []);
  useEffect(() => {
    let alive = true;
    // one more try if the network hiccuped; failing that, the still of the opening frame stays up
    loadPhotos()
      .catch(() => loadPhotos())
      .then(
        () => alive && setLoaded(true),
        () => {},
      );
    return () => {
      alive = false;
    };
  }, []);
  return (
    <Canvas
      // PCF. Plain `shadows` asks for the deprecated soft type, which three swaps for PCF on the
      // first frame, discarding every shader WarmUp has just compiled.
      shadows="percentage"
      frameloop={ready && active ? "always" : "never"}
      dpr={[1, 1.5]}
      gl={{ antialias: true, powerPreference: "high-performance", alpha: false, stencil: false }}
      camera={{ fov: BASE_FOV, near: 0.5, far: 3000, position: [10, 6, 25] }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.CustomToneMapping; // ACES + grade, see GRADE_* above
        gl.toneMappingExposure = 0.96;
        // reading back every shader log stalls on the GPU; only worth it while developing
        gl.debug.checkShaderErrors = process.env.NODE_ENV !== "production";
      }}
      // fades in over the sky poster once there is something to show
      style={{ position: "absolute", inset: 0, opacity: drawn ? 1 : 0, transition: "opacity 700ms ease-out" }}
      aria-hidden
    >
      {loaded && <World progress={progress} calm={calm} onReady={onReady} />}
      <FirstFrame onDrawn={() => setDrawn(true)} />
    </Canvas>
  );
}
