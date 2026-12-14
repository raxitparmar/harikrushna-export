"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";

import { useJourney } from "../context";
import { Box, COL, Cyl, GEO, RBox, Strut, mat, paint } from "../kit";
import { CONTAINER } from "../timeline";
import { containerDoorTexture, containerSideTexture, corrugationNormal, signTexture } from "../textures";
import { contactShadowMaterial, RIG_X, roadDust, tyreTexture } from "../realism";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

const { L, H, W } = CONTAINER;

// ---------------------------------------------------------------- wheels

/** Unit wheel parts (radius 1, width 1, axle along Z): shaped tyre + steel rim with hub and lug nuts. */
const WHEEL = (() => {
  const prof = [
    [0.64, -0.4], [0.78, -0.48], [0.9, -0.47], [0.97, -0.4], [1.0, -0.3],
    [1.0, 0.3], [0.97, 0.4], [0.9, 0.47], [0.78, 0.48], [0.64, 0.4],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  const tyre = new THREE.LatheGeometry(prof, 40);
  tyre.rotateX(Math.PI / 2);
  const parts: THREE.BufferGeometry[] = [];
  const barrel = new THREE.CylinderGeometry(0.645, 0.645, 0.8, 32, 1, true);
  barrel.rotateX(Math.PI / 2);
  parts.push(barrel);
  const disc = new THREE.CylinderGeometry(0.62, 0.62, 0.04, 32);
  disc.rotateX(Math.PI / 2);
  disc.translate(0, 0, 0.27);
  parts.push(disc);
  const hub = new THREE.CylinderGeometry(0.19, 0.25, 0.16, 20);
  hub.rotateX(Math.PI / 2);
  hub.translate(0, 0, 0.34);
  parts.push(hub);
  const cap = new THREE.SphereGeometry(0.12, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2);
  cap.rotateX(Math.PI / 2);
  cap.translate(0, 0, 0.41);
  parts.push(cap);
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const nut = new THREE.CylinderGeometry(0.036, 0.036, 0.09, 6);
    nut.rotateX(Math.PI / 2);
    nut.translate(Math.cos(a) * 0.3, Math.sin(a) * 0.3, 0.33);
    parts.push(nut);
  }
  const rim = mergeGeometries(parts.map((p) => (p.index ? p.toNonIndexed() : p)));
  const holes = mergeGeometries(
    Array.from({ length: 8 }, (_, i) => {
      const a = ((i + 0.5) / 8) * Math.PI * 2;
      const h = new THREE.CircleGeometry(0.075, 14);
      h.translate(Math.cos(a) * 0.47, Math.sin(a) * 0.47, 0.292);
      return h.toNonIndexed();
    }),
  );
  return { tyre, rim, holes };
})();

let wheelMats: { tyre: THREE.Material; rim: THREE.Material; hole: THREE.Material } | null = null;
function getWheelMats() {
  if (!wheelMats) {
    wheelMats = {
      tyre: new THREE.MeshStandardMaterial({ map: tyreTexture(), roughness: 0.9 }),
      rim: new THREE.MeshStandardMaterial({ color: "#a3a9ad", roughness: 0.36, metalness: 0.75 }),
      hole: new THREE.MeshBasicMaterial({ color: "#0e0f10" }),
    };
  }
  return wheelMats;
}

/** One wheel (or a dual pair). `side` mirrors it so the rim face always points outward. */
function Wheel({ r = 0.5, w = 0.3, dual = false, side = 1 }: { r?: number; w?: number; dual?: boolean; side?: number }) {
  const m = getWheelMats();
  return (
    <group scale={[1, 1, side]}>
      {(dual ? [-w * 0.56, w * 0.56] : [0]).map((dz) => (
        <group key={dz} position={[0, 0, dz]} scale={[r, r, w]}>
          <mesh geometry={WHEEL.tyre} material={m.tyre} castShadow receiveShadow />
          <mesh geometry={WHEEL.rim} material={m.rim} castShadow />
          <mesh geometry={WHEEL.holes} material={m.hole} />
        </group>
      ))}
    </group>
  );
}

/** Wheel set whose spin is driven by distance travelled. */
function Axle({ x, r, track, dual, spin }: { x: number; r: number; track: number; dual?: boolean; spin: (g: THREE.Group | null) => void }) {
  return (
    <>
      {[track, -track].map((z) => (
        <group key={z} position={[x, r, z]} ref={spin}>
          <Wheel r={r} dual={dual} side={z > 0 ? 1 : -1} />
        </group>
      ))}
    </>
  );
}

// ---------------------------------------------------------------- cab geometry

function extrude(shape: THREE.Shape, depth: number, bevel: number) {
  const g = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel * 0.9,
    bevelSegments: 4,
    curveSegments: 10,
  });
  g.translate(0, 0, -depth / 2);
  g.computeVertexNormals();
  return g;
}

/** Cab-over body (tractor-local x/y), 2.44 m wide after the bevel. */
const CAB = (() => {
  const s = new THREE.Shape();
  s.moveTo(2.98, 1.08);
  s.lineTo(5.16, 1.08);
  s.quadraticCurveTo(5.3, 1.1, 5.3, 1.3);
  s.lineTo(5.33, 2.3);
  s.quadraticCurveTo(5.33, 2.42, 5.22, 2.44);
  s.lineTo(5.06, 3.5);
  s.quadraticCurveTo(5.0, 3.72, 4.78, 3.74);
  s.lineTo(3.15, 3.76);
  s.quadraticCurveTo(2.98, 3.76, 2.98, 3.6);
  s.lineTo(2.98, 1.08);
  return extrude(s, 2.28, 0.08);
})();

/** Roof air deflector: a raked wedge. */
const DEFLECTOR = (() => {
  const s = new THREE.Shape();
  s.moveTo(3.25, 3.78);
  s.lineTo(4.82, 3.78);
  s.quadraticCurveTo(4.6, 4.2, 4.32, 4.44);
  s.lineTo(3.45, 4.56);
  s.quadraticCurveTo(3.25, 4.56, 3.25, 4.4);
  s.lineTo(3.25, 3.78);
  return extrude(s, 2.0, 0.06);
})();

/** Door window outline (follows the windscreen rake), and its rubber seal. */
function sideWindow(grow: number) {
  const s = new THREE.Shape();
  s.moveTo(4.22 - grow, 2.52 - grow);
  s.lineTo(5.16 + grow, 2.52 - grow);
  s.lineTo(5.02 + grow, 3.42 + grow);
  s.lineTo(4.22 - grow, 3.42 + grow);
  s.lineTo(4.22 - grow, 2.52 - grow);
  return new THREE.ShapeGeometry(s);
}
const SIDE_GLASS = sideWindow(0);
const SIDE_SEAL = sideWindow(0.05);

/** Mudguard arc over a wheel (upper half torus, widened by scale). */
const FENDER = new THREE.TorusGeometry(0.64, 0.05, 6, 20, Math.PI);

// ---------------------------------------------------------------- tractor + trailer

export function Truck() {
  const { state } = useJourney();
  const root = useRef<THREE.Group>(null);
  const wheels = useRef<{ g: THREE.Group; r: number }[]>([]);
  const cab = useRef<THREE.Group>(null);
  const spinner = (r: number) => (g: THREE.Group | null) => {
    if (g && !wheels.current.some((w) => w.g === g)) wheels.current.push({ g, r });
  };

  useFrame(() => {
    if (!root.current) return;
    root.current.position.x = state.truckX;
    RIG_X.value = state.truckX;
    for (const w of wheels.current) w.g.rotation.z = -state.wheelDist / w.r;
    // a touch of cab sway while moving
    if (cab.current) cab.current.rotation.x = Math.sin(state.time * 9) * 0.004 * state.truckSpeed;
  });

  const steelDark = mat("#2b3033", { rough: 0.6, metal: 0.4 });
  const chrome = mat("#dfe3e4", { rough: 0.2, metal: 0.9 });
  const glass = mat("#16232b", { rough: 0.04, metal: 0.9, side: THREE.DoubleSide });
  const { cabWhite, cabGreen, cabSaffron } = useMemo(
    () => ({ cabWhite: roadDust(paint(COL.white, 0.3)), cabGreen: roadDust(paint(COL.green700, 0.34)), cabSaffron: roadDust(paint(COL.saffron, 0.34)) }),
    [],
  );
  const contactShadow = useMemo(() => contactShadowMaterial(0.5), []);
  const plastic = mat("#1e2224", { rough: 0.65 });
  const visor = mat("#20262a", { rough: 0.3, metal: 0.4 });
  const bumperMat = mat("#3b4044", { rough: 0.45, metal: 0.35 });
  const badgeBack = mat("#f4f5f2", { rough: 0.4 });
  const [nameTex, setNameTex] = useState<THREE.Texture | null>(null);
  const [logoTex, setLogoTex] = useState<THREE.Texture | null>(null);
  useEffect(() => {
    let alive = true;
    signTexture([{ text: "HARIKRUSHNA", size: 150, color: "#145a36", weight: 800 }], 1024, 256, "#f4f5f2").then((t) => {
      if (alive) setNameTex(t);
    });
    new THREE.TextureLoader().load("/logo-mark.png", (t) => {
      t.colorSpace = THREE.SRGBColorSpace;
      if (alive) setLogoTex(t);
    });
    return () => {
      alive = false;
    };
  }, []);
  const tail = mat("#ff3b30", { emissive: "#ff2a1f", ei: 0.6, rough: 0.4 });
  const amber = mat("#ffb020", { emissive: "#ff9a00", ei: 0.7, rough: 0.4 });
  const head = mat("#fffbe8", { emissive: "#fff2c4", ei: 0.9, rough: 0.2 });

  const TX = 4.85; // tractor fifth-wheel position under the container front

  return (
    <group ref={root}>
      {/* soft contact shadow that grounds the rig on the asphalt */}
      <mesh position={[2.1, 0.035, 0]} rotation={[-Math.PI / 2, 0, 0]} material={contactShadow} renderOrder={1}>
        <planeGeometry args={[17.4, 3.6]} />
      </mesh>
      {/* ---------------- skeletal trailer */}
      <group>
        {[0.55, -0.55].map((z) => (
          <Box key={z} m={steelDark} s={[12.4, 0.34, 0.18]} position={[0, 1.12, z]} />
        ))}
        {[1.16, -1.16].map((z) => (
          <Box key={z} m={steelDark} s={[12.3, 0.17, 0.12]} position={[0, 1.365, z]} />
        ))}
        {Array.from({ length: 9 }, (_, i) => -6 + i * 1.5).map((x) => (
          <Box key={x} m={steelDark} s={[0.12, 0.2, 2.36]} position={[x, 1.25, 0]} />
        ))}
        {/* twist-lock corners */}
        {[-6.05, 6.05].flatMap((x) => [1.13, -1.13].map((z) => <Box key={`${x}${z}`} c="#d0d4d6" metal={0.5} rough={0.4} s={[0.22, 0.1, 0.22]} position={[x, 1.46, z]} />))}
        <Axle x={-3.15} r={0.5} track={0.86} dual spin={spinner(0.5)} />
        <Axle x={-4.4} r={0.5} track={0.86} dual spin={spinner(0.5)} />
        <Axle x={-5.65} r={0.5} track={0.86} dual spin={spinner(0.5)} />
        {[1.02, -1.02].map((z) => (
          <Box key={z} m={steelDark} s={[3.9, 0.07, 0.72]} position={[-4.4, 1.08, z]} />
        ))}
        {/* underride guard + tail lamps */}
        <Box m={steelDark} s={[0.12, 0.16, 2.3]} position={[-6.28, 0.62, 0]} />
        {[0.7, -0.7].map((z) => (
          <Box key={z} m={steelDark} s={[0.1, 0.55, 0.1]} position={[-6.18, 0.86, z]} />
        ))}
        {[1.02, -1.02].map((z) => (
          <Box key={z} m={tail} s={[0.06, 0.12, 0.32]} position={[-6.32, 0.78, z]} shadow={false} />
        ))}
        {/* landing gear */}
        {[0.62, -0.62].map((z) => (
          <group key={z}>
            <Box m={steelDark} s={[0.15, 0.82, 0.15]} position={[3.1, 0.62, z]} />
            <Box m={steelDark} s={[0.36, 0.06, 0.3]} position={[3.1, 0.2, z]} />
          </group>
        ))}
        {/* side guard rails in brand saffron */}
        {[1.18, -1.18].map((z) => (
          <Box key={z} c={COL.saffron} rough={0.5} s={[4.2, 0.12, 0.05]} position={[0.2, 0.72, z]} />
        ))}
      </group>

      {/* ---------------- cab-over tractor */}
      <group position={[TX, 0, 0]}>
        {[0.48, -0.48].map((z) => (
          <Box key={z} m={steelDark} s={[6.6, 0.3, 0.16]} position={[1.6, 0.95, z]} />
        ))}
        <mesh geometry={GEO.cyl} material={steelDark} position={[0, 1.18, 0]} scale={[1.1, 0.12, 1.1]} castShadow />
        <Axle x={0.62} r={0.52} track={0.86} dual spin={spinner(0.52)} />
        <Axle x={-0.7} r={0.52} track={0.86} dual spin={spinner(0.52)} />
        <Axle x={3.95} r={0.52} track={1.0} spin={spinner(0.52)} />
        {[0.95, -0.95].map((z) => (
          <Box key={z} m={steelDark} s={[2.5, 0.07, 0.66]} position={[-0.05, 1.12, z]} />
        ))}
        {/* fuel tank + battery box */}
        <mesh geometry={GEO.cyl} material={chrome} position={[1.95, 0.86, 1.02]} rotation={[0, 0, Math.PI / 2]} scale={[0.6, 1.3, 0.6]} castShadow />
        <Box m={steelDark} s={[0.9, 0.55, 0.5]} position={[1.95, 0.85, -1.0]} />
        {/* exhaust stack + air intake behind the cab */}
        <Cyl m={chrome} s={[0.17, 2.1, 0.17]} position={[2.82, 3.05, -1.02]} />
        <Cyl c="#2e3437" s={[0.3, 1.7, 0.3]} position={[2.82, 2.65, 1.02]} />

        {/* fenders over the steer axle */}
        {[1, -1].map((side) => (
          <mesh key={side} geometry={FENDER} material={plastic} position={[3.95, 0.52, side * 1.08]} scale={[1, 1, 2.6]} castShadow />
        ))}
        <group ref={cab}>
          {/* body: extruded side profile — sloped windscreen, rounded edges */}
          <mesh geometry={CAB} material={cabWhite} castShadow receiveShadow />
          {/* roof air deflector with the company name */}
          <mesh geometry={DEFLECTOR} material={cabWhite} castShadow />
          {nameTex && (
            // face forward (+x), then rake back to sit on the deflector slope
            <mesh position={[4.648, 4.2, 0]} rotation={[0, Math.PI / 2, 0.65, "ZYX"]}>
              <planeGeometry args={[1.9, 0.52]} />
              <meshStandardMaterial map={nameTex} roughness={0.35} />
            </mesh>
          )}
          {/* windscreen: rubber seal + glass that reflects the sky */}
          <Box m={plastic} s={[0.015, 1.14, 2.26]} position={[5.207, 2.979, 0]} rotation={[0, 0, 0.15]} shadow={false} />
          <Box m={glass} s={[0.02, 1.02, 2.12]} position={[5.216, 2.981, 0]} rotation={[0, 0, 0.15]} shadow={false} />
          <Box m={plastic} s={[0.05, 0.05, 1.9]} position={[5.235, 2.5, 0]} shadow={false} />
          {/* sun visor */}
          <Box m={visor} s={[0.42, 0.05, 2.34]} position={[5.2, 3.68, 0]} rotation={[0, 0, -0.2]} />
          {[1, -1].map((side) => {
            const z = side * 1.226;
            return (
              <group key={side}>
                {/* door window */}
                <mesh geometry={SIDE_SEAL} material={plastic} position={[0, 0, z - side * 0.002]} />
                <mesh geometry={SIDE_GLASS} material={glass} position={[0, 0, z]} />
                {/* door shut line, handle, steps */}
                <Box m={plastic} s={[0.025, 2.35, 0.012]} position={[4.13, 2.32, z]} shadow={false} />
                <Box m={plastic} s={[1.2, 0.022, 0.012]} position={[4.72, 1.16, z]} shadow={false} />
                <Box m={chrome} s={[0.24, 0.05, 0.04]} position={[4.34, 2.36, side * 1.24]} shadow={false} />
                {[0.86, 0.52].map((y) => (
                  <Box key={y} m={plastic} s={[0.62, 0.05, 0.3]} position={[4.66, y, side * 1.1]} />
                ))}
                <Box m={plastic} s={[0.04, 0.5, 0.3]} position={[4.33, 0.7, side * 1.1]} />
                {/* brand livery: green lower panel + saffron stripe */}
                <Box m={cabGreen} s={[2.22, 0.5, 0.01]} position={[4.12, 1.42, z + side * 0.002]} shadow={false} />
                <Box m={cabSaffron} s={[2.22, 0.09, 0.01]} position={[4.12, 1.76, z + side * 0.002]} shadow={false} />
                {/* mirrors on arms */}
                <Strut a={[5.05, 3.18, side * 1.2]} b={[5.5, 3.22, side * 1.52]} r={0.025} c="#22272a" />
                <Strut a={[5.05, 2.4, side * 1.2]} b={[5.5, 2.5, side * 1.52]} r={0.025} c="#22272a" />
                <RBox m={plastic} s={[0.1, 0.66, 0.28]} position={[5.52, 2.86, side * 1.56]} />
                <Box m={glass} s={[0.012, 0.58, 0.22]} position={[5.462, 2.86, side * 1.56]} shadow={false} />
              </group>
            );
          })}
          {/* front: livery, grille with the brand badge */}
          <Box m={cabGreen} s={[0.01, 0.42, 2.3]} position={[5.383, 1.36, 0]} shadow={false} />
          <Box m={plastic} s={[0.02, 0.46, 1.56]} position={[5.39, 1.84, 0]} shadow={false} />
          {[1.66, 1.76, 1.86, 1.96, 2.04].map((y) => (
            <Box key={y} m={chrome} s={[0.03, 0.026, 1.5]} position={[5.405, y, 0]} shadow={false} />
          ))}
          <Box m={cabSaffron} s={[0.01, 0.08, 2.3]} position={[5.385, 2.16, 0]} shadow={false} />
          <mesh position={[5.418, 1.85, 0]} rotation={[0, Math.PI / 2, 0]} material={badgeBack}>
            <circleGeometry args={[0.19, 28]} />
          </mesh>
          {logoTex && (
            <mesh position={[5.422, 1.85, 0]} rotation={[0, Math.PI / 2, 0]}>
              <circleGeometry args={[0.16, 28]} />
              <meshStandardMaterial map={logoTex} transparent roughness={0.4} />
            </mesh>
          )}
          {/* roof marker lamps */}
          {[-0.6, -0.2, 0.2, 0.6].map((z) => (
            <Box key={z} m={amber} s={[0.07, 0.06, 0.14]} position={[5.08, 3.8, z]} shadow={false} />
          ))}
        </group>
        {/* bumper, headlamp clusters, fog lamps, indicators */}
        <RBox m={bumperMat} s={[0.36, 0.5, 2.48]} position={[5.34, 0.82, 0]} />
        <Box m={plastic} s={[0.06, 0.1, 2.3]} position={[5.5, 0.6, 0]} shadow={false} />
        {[1, -1].map((side) => (
          <group key={side}>
            <RBox m={chrome} s={[0.06, 0.24, 0.56]} position={[5.5, 0.92, side * 0.82]} shadow={false} />
            <Box m={head} s={[0.04, 0.17, 0.48]} position={[5.535, 0.92, side * 0.82]} shadow={false} />
            <Box m={amber} s={[0.05, 0.12, 0.13]} position={[5.52, 0.92, side * 1.16]} shadow={false} />
            <mesh geometry={GEO.cyl} material={head} position={[5.52, 0.68, side * 0.82]} rotation={[0, 0, Math.PI / 2]} scale={[0.13, 0.04, 0.13]} />
          </group>
        ))}
      </group>
    </group>
  );
}

// ---------------------------------------------------------------- cargo

const palletCache = new Map<number, THREE.BufferGeometry>();
let palletMat: THREE.MeshStandardMaterial | null = null;

/**
 * One pallet of jute sacks as a single merged, vertex-coloured mesh
 * (runners + deck boards + pillowy sacks) so a full container is a handful of draw calls.
 */
function palletGeometry(layers: number) {
  let geo = palletCache.get(layers);
  if (geo) return geo;
  const parts: THREE.BufferGeometry[] = [];
  const tint = (g: THREE.BufferGeometry, c: THREE.Color) => {
    const n = g.attributes.position.count;
    const arr = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) arr.set([c.r, c.g, c.b], i * 3);
    g.setAttribute("color", new THREE.BufferAttribute(arr, 3));
    return g;
  };
  const wood = new THREE.Color(COL.pallet);
  for (const z of [-0.44, 0, 0.44]) {
    const b = new THREE.BoxGeometry(1.2, 0.1, 0.12);
    b.translate(0, 0.05, z);
    parts.push(tint(b, wood.clone().multiplyScalar(0.8)));
  }
  for (let k = 0; k < 7; k++) {
    const b = new THREE.BoxGeometry(1.2, 0.03, 0.12);
    b.translate(0, 0.115, -0.44 + k * 0.1467);
    parts.push(tint(b, wood.clone().multiplyScalar(0.92 + ((k * 5) % 3) * 0.05)));
  }
  const jute = new THREE.Color(COL.jute);
  let i = 0;
  for (let l = 0; l < layers; l++) {
    for (const x of [-0.3, 0.3]) {
      for (const z of [-0.24, 0.24]) {
        const sack = new RoundedBoxGeometry(1, 1, 1, 3, 0.22);
        sack.scale(0.56, 0.24, 0.4);
        sack.rotateY(((i * 37) % 7) * 0.03 - 0.09);
        sack.translate(x, 0.26 + l * 0.24, z);
        parts.push(tint(sack, jute.clone().multiplyScalar(0.9 + ((i * 13) % 7) * 0.03)));
        i++;
      }
    }
  }
  geo = mergeGeometries(parts.map((g) => (g.index ? g.toNonIndexed() : g)))!;
  palletCache.set(layers, geo);
  return geo;
}

/** A pallet stacked with jute sacks (spices / grains). */
export function Pallet({ position = [0, 0, 0] as [number, number, number], layers = 3 }) {
  palletMat ??= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.93 });
  return <mesh geometry={palletGeometry(layers)} material={palletMat} position={position} castShadow receiveShadow />;
}

// ---------------------------------------------------------------- container

export function HarikrushnaContainer() {
  const { state } = useJourney();
  const root = useRef<THREE.Group>(null);
  const doorL = useRef<THREE.Group>(null);
  const doorR = useRef<THREE.Group>(null);
  const loaded = useRef<THREE.Group>(null);
  const cargo = useRef<THREE.Group>(null);
  const [side, setSide] = useState<THREE.Texture | null>(null);
  const [door, setDoor] = useState<THREE.Texture | null>(null);

  const ribs = useMemo(() => {
    const n = corrugationNormal();
    n.repeat.set(58, 1);
    return n;
  }, []);
  const ribsEnd = useMemo(() => {
    const n = corrugationNormal();
    n.repeat.set(12, 1);
    return n;
  }, []);

  useEffect(() => {
    let alive = true;
    containerSideTexture().then((t) => alive && setSide(t));
    containerDoorTexture().then((t) => alive && setDoor(t));
    return () => {
      alive = false;
    };
  }, []);

  const mats = useMemo(() => {
    const green = new THREE.MeshStandardMaterial({ color: "#15603a", roughness: 0.5, metalness: 0.32, normalMap: ribsEnd, normalScale: new THREE.Vector2(0.9, 0.9) });
    const plain = new THREE.MeshStandardMaterial({ color: "#15603a", roughness: 0.55, metalness: 0.3 });
    const interior = new THREE.MeshStandardMaterial({ color: "#1d2a22", roughness: 0.9 });
    const floor = new THREE.MeshStandardMaterial({ color: "#6b4f33", roughness: 0.9 });
    const brand = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.48, metalness: 0.3, normalMap: ribs, normalScale: new THREE.Vector2(0.9, 0.9) });
    const doorMat = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.5, metalness: 0.28 });
    const frame = new THREE.MeshStandardMaterial({ color: "#0f4a2c", roughness: 0.6, metalness: 0.2 });
    const casting = new THREE.MeshStandardMaterial({ color: "#c9cdcf", roughness: 0.5, metalness: 0.4 });
    return { green, plain, interior, floor, brand, doorMat, frame, casting };
  }, [ribs, ribsEnd]);

  useEffect(() => {
    if (side) {
      mats.brand.map = side;
      mats.brand.needsUpdate = true;
    } else {
      mats.brand.color.set("#15603a");
    }
    if (side) mats.brand.color.set("#ffffff");
  }, [side, mats]);
  useEffect(() => {
    if (door) {
      mats.doorMat.map = door;
      mats.doorMat.needsUpdate = true;
    } else mats.doorMat.color.set("#15603a");
    if (door) mats.doorMat.color.set("#ffffff");
  }, [door, mats]);

  useFrame(() => {
    const c = state.container;
    if (root.current) {
      root.current.position.set(c.x, c.y, c.z);
      root.current.rotation.set(c.roll, c.yaw, 0);
    }
    if (doorL.current) doorL.current.rotation.y = state.doorAngle;
    if (doorR.current) doorR.current.rotation.y = -state.doorAngle;
    if (loaded.current) loaded.current.visible = state.palletLoaded;
    // nobody can see the load once the doors are shut
    if (cargo.current) cargo.current.visible = state.doorAngle > 0.001;
  });

  const t = 0.06;
  const { green, plain, interior, floor, brand, doorMat, frame, casting } = mats;
  // BoxGeometry face order: +X, -X, +Y, -Y, +Z, -Z
  const sideZ = [plain, plain, plain, plain, brand, interior];
  const sideNZ = [plain, plain, plain, plain, interior, brand];
  const top = [plain, plain, green, interior, plain, plain];
  const bottom = [plain, plain, floor, plain, plain, plain];
  const front = [green, interior, plain, plain, plain, plain];
  const dw = W / 2 - 0.06;

  return (
    <group ref={root}>
      <mesh geometry={GEO.box} material={sideZ} position={[0, 0, W / 2 - t / 2]} scale={[L, H, t]} castShadow receiveShadow />
      <mesh geometry={GEO.box} material={sideNZ} position={[0, 0, -W / 2 + t / 2]} scale={[L, H, t]} castShadow receiveShadow />
      <mesh geometry={GEO.box} material={top} position={[0, H / 2 - t / 2, 0]} scale={[L, t, W]} castShadow receiveShadow />
      <mesh geometry={GEO.box} material={bottom} position={[0, -H / 2 + t / 2, 0]} scale={[L, t, W]} receiveShadow />
      <mesh geometry={GEO.box} material={front} position={[L / 2 - t / 2, 0, 0]} scale={[t, H, W]} castShadow />
      {/* frame: corner posts, rails, castings */}
      {[L / 2 - 0.08, -L / 2 + 0.08].flatMap((x) =>
        [W / 2 - 0.08, -W / 2 + 0.08].map((z) => <mesh key={`p${x}${z}`} geometry={GEO.box} material={frame} position={[x, 0, z]} scale={[0.17, H, 0.17]} castShadow />),
      )}
      {[H / 2 - 0.07, -H / 2 + 0.07].flatMap((y) =>
        [W / 2 - 0.07, -W / 2 + 0.07].map((z) => <mesh key={`r${y}${z}`} geometry={GEO.box} material={frame} position={[0, y, z]} scale={[L, 0.15, 0.15]} castShadow />),
      )}
      <mesh geometry={GEO.box} material={frame} position={[-L / 2 + 0.05, H / 2 - 0.12, 0]} scale={[0.12, 0.24, W]} />
      <mesh geometry={GEO.box} material={frame} position={[-L / 2 + 0.05, -H / 2 + 0.1, 0]} scale={[0.12, 0.2, W]} />
      {[L / 2 - 0.09, -L / 2 + 0.09].flatMap((x) =>
        [H / 2 - 0.06, -H / 2 + 0.06].flatMap((y) =>
          [W / 2 - 0.09, -W / 2 + 0.09].map((z) => <mesh key={`c${x}${y}${z}`} geometry={GEO.box} material={casting} position={[x, y, z]} scale={[0.2, 0.13, 0.2]} />),
        ),
      )}

      {/* cargo already inside: pallets of sacks */}
      <group ref={cargo} position={[0, -H / 2 + t, 0]}>
        {[4.6, 3.3, 2.0, 0.7, -0.6, -1.9, -3.2].flatMap((x) => [0.58, -0.58].map((z) => <Pallet key={`${x}${z}`} position={[x, 0, z]} layers={x > 1 ? 4 : 3} />))}
        <group ref={loaded}>
          <Pallet position={[-5.4, 0, 0]} />
        </group>
      </group>

      {/* rear doors on their hinges */}
      <group ref={doorL} position={[-L / 2 - 0.02, 0, W / 2 - 0.06]}>
        <mesh geometry={GEO.box} material={[plain, doorMat, plain, plain, plain, plain]} position={[0, 0, -dw / 2]} scale={[0.05, H - 0.26, dw]} castShadow />
        {[-0.3, -0.85].map((z) => (
          <mesh key={z} geometry={GEO.cylLow} material={casting} position={[-0.06, 0, z]} scale={[0.05, H - 0.4, 0.05]} />
        ))}
      </group>
      <group ref={doorR} position={[-L / 2 - 0.02, 0, -W / 2 + 0.06]}>
        <mesh geometry={GEO.box} material={[plain, green, plain, plain, plain, plain]} position={[0, 0, dw / 2]} scale={[0.05, H - 0.26, dw]} castShadow />
        {[0.3, 0.85].map((z) => (
          <mesh key={z} geometry={GEO.cylLow} material={casting} position={[-0.06, 0, z]} scale={[0.05, H - 0.4, 0.05]} />
        ))}
      </group>
    </group>
  );
}

// ---------------------------------------------------------------- forklift

export function Forklift() {
  const { state } = useJourney();
  const root = useRef<THREE.Group>(null);
  const forks = useRef<THREE.Group>(null);
  const load = useRef<THREE.Group>(null);
  const wheels = useRef<THREE.Group[]>([]);

  useFrame(() => {
    const f = state.fork;
    if (!root.current) return;
    root.current.visible = f.visible;
    root.current.position.set(f.x, 0, f.z);
    root.current.rotation.y = f.rotY;
    if (forks.current) forks.current.position.y = f.forkY;
    if (load.current) load.current.visible = f.carrying;
    for (const w of wheels.current) w.rotation.z = -f.x / 0.3;
  });

  const body = mat(COL.saffron, { rough: 0.45 });
  const dark = mat("#2a2f31", { rough: 0.6, metal: 0.3 });
  const contact = useMemo(() => contactShadowMaterial(0.45), []);

  return (
    <group ref={root}>
      <mesh position={[0.1, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]} material={contact} renderOrder={1}>
        <planeGeometry args={[3.3, 1.9]} />
      </mesh>
      <RBox m={body} s={[1.7, 0.9, 1.12]} position={[-0.1, 0.72, 0]} />
      <RBox c={COL.green800} rough={0.5} s={[0.55, 1.05, 1.12]} position={[-0.9, 0.8, 0]} />
      <Box m={dark} s={[0.5, 0.42, 0.5]} position={[-0.2, 1.38, 0]} />
      {/* overhead guard */}
      {[
        [0.45, 0.5],
        [0.45, -0.5],
        [-0.65, 0.5],
        [-0.65, -0.5],
      ].map(([x, z]) => (
        <Box key={`${x}${z}`} m={dark} s={[0.07, 1.25, 0.07]} position={[x, 1.78, z]} />
      ))}
      <Box m={dark} s={[1.2, 0.06, 1.1]} position={[-0.1, 2.42, 0]} />
      {/* mast */}
      {[0.36, -0.36].map((z) => (
        <Box key={z} m={dark} s={[0.1, 2.3, 0.12]} position={[0.88, 1.25, z]} />
      ))}
      <group ref={forks}>
        <Box m={dark} s={[0.08, 0.55, 0.9]} position={[0.95, 0.25, 0]} />
        {[0.3, -0.3].map((z) => (
          <Box key={z} m={dark} s={[1.6, 0.05, 0.13]} position={[1.75, 0, z]} />
        ))}
        <group ref={load}>
          <Pallet position={[1.9, 0.03, 0]} />
        </group>
      </group>
      {[
        [0.55, 0.5],
        [0.55, -0.5],
        [-0.75, 0.5],
        [-0.75, -0.5],
      ].map(([x, z]) => (
        <group key={`${x}${z}`} position={[x, 0.3, z]} ref={(g) => { if (g && !wheels.current.includes(g)) wheels.current.push(g); }}>
          <Wheel r={0.3} w={0.22} />
        </group>
      ))}
    </group>
  );
}
