"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";

import { useJourney } from "../context";
import { Box, COL, Cyl, GEO, type Part, mat, mergeParts, rng, strutPart } from "../kit";
import { COAST_X, CONTAINER, PORT_X, SEA_Y, SPREADER_PARK_Y } from "../timeline";
import { corrugationNormal, quayTexture } from "../textures";
import { addGroundDetail, containerGrimeTexture, sharedDetailTexture, weathered } from "../realism";

// Real-world container liveries: weathered reds, navies, greys, white, brown.
export const YARD_COLORS = ["#8e2f25", "#24476b", "#2d6a8e", "#6c7479", "#9aa0a3", "#2f5d3a", "#b8621d", "#d8d4c8", "#6b4430", "#7d1f1f", "#c0922c", "#3a3f44", "#1f5f8b", "#a8432c"];

/** Shared steel-box material for stacked containers: corrugation + grime, tinted per instance. */
export function cargoMaterial(ribs: number) {
  const n = corrugationNormal();
  n.repeat.set(ribs, 1);
  return new THREE.MeshStandardMaterial({
    map: containerGrimeTexture(),
    roughness: 0.55,
    metalness: 0.3,
    normalMap: n,
    normalScale: new THREE.Vector2(0.9, 0.9),
  });
}

const QUAY_X1 = 282;
const QUAY_Z0 = -9;
const QUAY_Z1 = 62;

// ---------------------------------------------------------------- quay

export function Quay() {
  // bollards (post + cap) and the rubber fenders hung below them, merged
  const fixtures = useMemo(() => {
    const posts: Part[] = [];
    const fenders: Part[] = [];
    for (let x = COAST_X + 6; x < QUAY_X1 - 4; x += 12) {
      posts.push({ g: GEO.cyl, p: [x, 0.35, QUAY_Z0 + 0.5], s: [0.5, 0.7, 0.5] }, { g: GEO.cyl, p: [x, 0.72, QUAY_Z0 + 0.5], s: [0.7, 0.12, 0.7] });
      fenders.push({ g: GEO.cyl, p: [x + 6, -0.9, QUAY_Z0 - 0.25], r: [0, 0, Math.PI / 2], s: [0.9, 2.2, 0.9] });
    }
    return { posts: mergeParts(posts), fenders: mergeParts(fenders) };
  }, []);
  const apron = useMemo(() => {
    const t = quayTexture();
    t.repeat.set((QUAY_X1 - COAST_X) / 24, (QUAY_Z1 - QUAY_Z0) / 24);
    const m = addGroundDetail(new THREE.MeshStandardMaterial({ map: t, roughness: 0.92 }), sharedDetailTexture(), {
      fine: 2.6,
      mid: 9,
      coarse: 55,
      strength: 0.35,
    });
    return m;
  }, []);
  const railSteel = mat("#b4b8b9", { rough: 0.3, metal: 0.8 });
  const channel = mat("#55585a", { rough: 0.9 });
  const cx = (COAST_X + QUAY_X1) / 2;
  const len = QUAY_X1 - COAST_X;
  return (
    <group>
      <mesh position={[cx, -2.54, (QUAY_Z0 + QUAY_Z1) / 2]} receiveShadow castShadow material={weathered("#b3afa5", 0.95)}>
        <boxGeometry args={[len, 5, QUAY_Z1 - QUAY_Z0]} />
      </mesh>
      {/* apron slabs (the block below sits 4 cm lower so the two never z-fight) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[cx, 0, (QUAY_Z0 + QUAY_Z1) / 2]} material={apron} receiveShadow>
        <planeGeometry args={[len, QUAY_Z1 - QUAY_Z0]} />
      </mesh>
      {/* seaward rock armour along the coastline */}
      <mesh position={[COAST_X - 1, -2.4, -210]} material={mat("#9a9488", { rough: 1 })} receiveShadow>
        <boxGeometry args={[3, 5, 400]} />
      </mesh>
      {/* yellow edge marking on the coping */}
      <Box c="#e2b62e" rough={0.85} s={[len, 0.02, 0.26]} position={[cx, 0.012, QUAY_Z0 + 0.16]} shadow={false} />
      {/* crane rails: steel head set in a grout channel */}
      {[5, -8].map((z) => (
        <group key={z}>
          <Box m={channel} s={[len, 0.02, 0.9]} position={[cx, 0.01, z]} shadow={false} />
          <Box m={railSteel} s={[len, 0.07, 0.14]} position={[cx, 0.035, z]} shadow={false} />
        </group>
      ))}
      <mesh geometry={fixtures.posts} material={mat("#2c3134", { rough: 0.6 })} castShadow receiveShadow />
      <mesh geometry={fixtures.fenders} material={mat("#1c1f21", { rough: 0.9 })} />
    </group>
  );
}

// ---------------------------------------------------------------- ship-to-shore crane

function Cable({ get }: { get: () => [THREE.Vector3, THREE.Vector3] }) {
  const ref = useRef<THREE.Mesh>(null);
  const up = useMemo(() => new THREE.Vector3(0, 1, 0), []);
  const dir = useMemo(() => new THREE.Vector3(), []);
  useFrame(() => {
    const m = ref.current;
    if (!m) return;
    const [a, b] = get();
    dir.copy(b).sub(a);
    const len = dir.length();
    m.position.copy(a).add(b).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(up, dir.normalize());
    m.scale.set(0.07, len, 0.07);
  });
  return <mesh ref={ref} geometry={GEO.cylLow} material={mat("#30363a", { rough: 0.5, metal: 0.5 })} />;
}

export function Crane({ x = PORT_X, live = false, parkZ = 6 }: { x?: number; live?: boolean; parkZ?: number }) {
  const { state } = useJourney();
  const trolley = useRef<THREE.Group>(null);
  const spreader = useRef<THREE.Group>(null);
  const tmpA = useMemo(() => [0, 1, 2, 3].map(() => new THREE.Vector3()), []);
  const tmpB = useMemo(() => [0, 1, 2, 3].map(() => new THREE.Vector3()), []);

  const pose = () => (live ? { tz: state.trolleyZ, sy: state.spreaderY } : { tz: parkZ, sy: SPREADER_PARK_Y + 2 });

  useFrame(() => {
    const { tz, sy } = pose();
    if (trolley.current) trolley.current.position.z = tz;
    if (spreader.current) spreader.current.position.set(0, sy, tz);
  });

  const steel = mat("#e07726", { rough: 0.42, metal: 0.28 });
  const dark = mat("#3a3f42", { rough: 0.5, metal: 0.4 });
  const white = mat("#f3f3ef", { rough: 0.6 });
  const BOOM_Y = 29;
  // the static frame is baked into a few merged meshes (one draw call per material)
  const frame = useMemo(() => {
    const xs = [x - 9, x + 9];
    const zs = [5, -8];
    const BZ0 = 16, BZ1 = -38;
    const box = (p: [number, number, number], s: [number, number, number]): Part => ({ g: GEO.box, p, s });
    const steelParts: Part[] = [];
    const darkParts: Part[] = [];
    const stayParts: Part[] = [];
    // legs, sill beams with bogies, portal beams and braces
    for (const lx of xs) for (const lz of zs) steelParts.push(box([lx, 13.9, lz], [1.1, 27, 1.1]));
    for (const lz of zs) {
      steelParts.push(box([x, 0.75, lz], [20.4, 0.9, 1.5]), box([x, 27, lz], [19.2, 1.2, 1.1]));
      steelParts.push(strutPart([xs[0], 16, lz], [xs[1], 26.4, lz], 0.22), strutPart([xs[1], 16, lz], [xs[0], 26.4, lz], 0.22));
      for (const lx of xs) darkParts.push(box([lx, 0.3, lz], [3.2, 0.6, 1.8]));
    }
    for (const lx of xs) steelParts.push(box([lx, 16, -1.5], [1.0, 1.4, 14.2]));
    // boom girders + cross ties
    for (const gx of [x - 4, x + 4]) steelParts.push(box([gx, BOOM_Y, (BZ0 + BZ1) / 2], [1.0, 1.8, BZ0 - BZ1]));
    for (let i = 0; i < 10; i++) steelParts.push(box([x, BOOM_Y + 0.7, BZ0 - 2 - i * 5.6], [8, 0.5, 0.5]));
    // A-frame apex, forestays and backstays
    steelParts.push(box([x, 42, -1.5], [9.4, 1.0, 1.0]));
    for (const ax of [x - 4.2, x + 4.2]) {
      const leg = ax < x ? xs[0] : xs[1];
      steelParts.push(strutPart([leg, 27.6, 5], [ax, 42, -1.5], 0.38), strutPart([leg, 27.6, -8], [ax, 42, -1.5], 0.38));
      for (const z of [-22, -36.5, 14.5]) stayParts.push(strutPart([ax, 42, -1.5], [ax, BOOM_Y + 0.8, z], 0.14));
    }
    // machinery house with its steel skirt
    steelParts.push(box([x, BOOM_Y + 2.1, 11.5], [9.05, 0.5, 7.05]));
    return {
      steel: mergeParts(steelParts),
      dark: mergeParts(darkParts),
      stays: mergeParts(stayParts),
      house: mergeParts([box([x, BOOM_Y + 3, 11.5], [9, 4, 7])]),
    };
  }, [x]);

  return (
    <group>
      <mesh geometry={frame.steel} material={steel} castShadow receiveShadow />
      <mesh geometry={frame.dark} material={dark} castShadow receiveShadow />
      <mesh geometry={frame.stays} material={mat("#2f3437", { rough: 0.5, metal: 0.3 })} castShadow />
      <mesh geometry={frame.house} material={white} castShadow receiveShadow />
      <mesh position={[x, 42.7, -1.5]} geometry={GEO.sphere} material={mat("#ff3b30", { emissive: "#ff1a10", ei: 1.2 })} scale={0.45} />

      {/* trolley with operator cab */}
      <group ref={trolley} position={[x, 0, live ? 0 : parkZ]}>
        <Box m={white} s={[9.2, 1.1, 3.6]} position={[0, BOOM_Y + 1.5, 0]} />
        <Box m={dark} s={[2.2, 2.0, 2.0]} position={[-2.6, BOOM_Y - 1.6, 1.6]} />
        <Box c={COL.glass} metal={0.5} rough={0.15} s={[2.24, 1.2, 1.6]} position={[-2.6, BOOM_Y - 1.7, 1.5]} shadow={false} />
      </group>
      {/* spreader */}
      <group position={[x, 0, 0]}>
        <group ref={spreader}>
          <Box c="#f5c518" rough={0.5} s={[CONTAINER.L, 0.32, CONTAINER.W + 0.06]} position={[0, 0, 0]} />
          <Box m={dark} s={[2.6, 0.9, 1.6]} position={[0, 0.6, 0]} />
        </group>
      </group>
      {[
        [-3.6, -1.3, -5.6, -1.0],
        [3.6, -1.3, 5.6, -1.0],
        [-3.6, 1.3, -5.6, 1.0],
        [3.6, 1.3, 5.6, 1.0],
      ].map(([ax, az, bx, bz], i) => (
        <Cable
          key={i}
          get={() => {
            const { tz, sy } = pose();
            tmpA[i].set(x + ax, BOOM_Y + 0.9, tz + az);
            tmpB[i].set(x + bx * 0.62, sy + 1.0, tz + bz);
            return [tmpA[i], tmpB[i]];
          }}
        />
      ))}
    </group>
  );
}

// ---------------------------------------------------------------- container yard

export function ContainerYard() {
  const ref = useRef<THREE.InstancedMesh>(null);
  const items = useMemo(() => {
    const r = rng(42);
    const out: { x: number; y: number; z: number; c: string }[] = [];
    const blocks = [{ x0: 206, x1: 278, z0: 14, z1: 48 }];
    for (const b of blocks) {
      for (let x = b.x0 + CONTAINER.L / 2; x + CONTAINER.L / 2 <= b.x1; x += CONTAINER.L + 1.4) {
        for (let z = b.z0, k = 0; z <= b.z1; z += CONTAINER.W + 0.3, k++) {
          if (k % 6 === 5) continue; // aisle
          const tiers = 1 + Math.floor(r() * 4);
          for (let t = 0; t < tiers; t++) {
            out.push({ x, y: CONTAINER.H / 2 + t * CONTAINER.H, z, c: YARD_COLORS[Math.floor(r() * YARD_COLORS.length)] });
          }
        }
      }
    }
    return out;
  }, []);
  const material = useMemo(() => cargoMaterial(58), []);
  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    const col = new THREE.Color();
    items.forEach((it, i) => {
      m.makeScale(CONTAINER.L, CONTAINER.H - 0.02, CONTAINER.W).setPosition(it.x, it.y, it.z);
      ref.current!.setMatrixAt(i, m);
      ref.current!.setColorAt(i, col.set(it.c));
    });
    ref.current!.instanceMatrix.needsUpdate = true;
    if (ref.current!.instanceColor) ref.current!.instanceColor.needsUpdate = true;
    ref.current!.computeBoundingSphere();
  }, [items]);
  return <instancedMesh ref={ref} args={[GEO.box, material, items.length]} castShadow receiveShadow />;
}

export function LightTowers() {
  return (
    <group>
      {[166, 214, 258].map((x) => (
        <group key={x} position={[x, 0, 48]}>
          <Cyl c="#9aa1a4" metal={0.4} rough={0.5} s={[0.6, 30, 0.6]} position={[0, 15, 0]} />
          <Box c="#2f3437" s={[3.4, 1.6, 0.4]} position={[0, 30.4, 0]} />
          <Box m={mat("#fff6d8", { emissive: "#fff1c2", ei: 0.8 })} s={[3.0, 1.2, 0.05]} position={[0, 30.4, -0.23]} shadow={false} />
        </group>
      ))}
    </group>
  );
}

export const WATER_LEVEL = SEA_Y;
