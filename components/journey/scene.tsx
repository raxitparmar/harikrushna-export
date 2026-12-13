"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import type { MotionValue } from "framer-motion";

import { JourneyContext, type JourneyRefs } from "./context";
import { cameraAt, computeState, createState, type CameraFrame } from "./timeline";
import { Forklift, HarikrushnaContainer, Truck } from "./models/truck";
import { Crops, Ground, Hills, KmStones, Packhouse, PowerLine, RoadSigns, Trees, Turbines, Village } from "./models/landscape";
import { ContainerYard, Crane, LightTowers, Quay } from "./models/port";
import { Gulls, Ship } from "./models/ship";
import { CargoPlane, Ocean, SkyDome, SUN_DIR } from "./models/sky";

const BASE_FOV = 34;
const SUN_INTENSITY = 3.5;
const SUN_DAY = new THREE.Color("#ffe4bd");
const SUN_EVE = new THREE.Color("#ffb877");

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
    cameraAt(p, s, frame);

    const cam = camera as THREE.PerspectiveCamera;
    const aspect = size.width / Math.max(1, size.height);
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
    const wide = aspect >= 1.05;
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
      sun.current.color.copy(SUN_DAY).lerp(SUN_EVE, s.sunset);
      sun.current.intensity = SUN_INTENSITY - s.sunset * 0.9;
    }
    if (hemi.current) hemi.current.intensity = 0.2 - s.sunset * 0.06;
    scene.environmentIntensity = 0.62 - s.sunset * 0.12;
  }, -1);

  const mobile = size.width < 768;
  return (
    <>
      {/* sky + ground fill on top of the baked sky environment */}
      <hemisphereLight ref={hemi} args={["#dcefff", "#7d8a5a", 0.32]} />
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

function World({ progress, calm }: { progress: MotionValue<number>; calm: boolean }) {
  const refs = useMemo<JourneyRefs>(() => ({ state: createState(), calm }), [calm]);
  return (
    <JourneyContext.Provider value={refs}>
      <Rig progress={progress} refs={refs} />
      <AdaptiveResolution />
      <fog attach="fog" args={["#f7ead7", 170, 980]} />
      <SkyDome />
      <Ocean />
      <Ground />
      <Hills />
      <Trees />
      <Crops />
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
    </JourneyContext.Provider>
  );
}

const PORT_SIDE = 240;

export default function JourneyScene({
  progress,
  active,
  calm,
  onReady,
}: {
  progress: MotionValue<number>;
  active: boolean;
  calm: boolean;
  onReady?: () => void;
}) {
  return (
    <Canvas
      shadows
      frameloop={active ? "always" : "never"}
      dpr={[1, 1.5]}
      gl={{ antialias: true, powerPreference: "high-performance", alpha: false, stencil: false }}
      camera={{ fov: BASE_FOV, near: 0.5, far: 3000, position: [10, 6, 25] }}
      onCreated={({ gl }) => {
        gl.toneMappingExposure = 1.02;
        onReady?.();
      }}
      style={{ position: "absolute", inset: 0 }}
      aria-hidden
    >
      <World progress={progress} calm={calm} />
    </Canvas>
  );
}
