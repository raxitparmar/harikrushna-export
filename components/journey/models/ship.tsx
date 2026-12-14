"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";

import { useJourney } from "../context";
import { Box, COL, GEO, SoftBox, Strut, mat, rng } from "../kit";
import { CONTAINER, SEA_Y } from "../timeline";
import { railingTexture, windowsTexture } from "../textures";
import { CUTOUT, foamMaterial, hullGrime } from "../realism";
import { YARD_COLORS, cargoMaterial } from "./port";

const HALF_L = 36;
const HALF_B = 7.5;
const DECK_Y = 5;
const HATCH_Y = 5.3;

function hullShape(inset = 0) {
  const b = HALF_B - inset;
  const s = new THREE.Shape();
  s.moveTo(-HALF_L + inset, -b + 0.8);
  s.quadraticCurveTo(-HALF_L + inset, -b, -HALF_L + inset + 1, -b);
  s.lineTo(18, -b);
  s.bezierCurveTo(28, -b, 34 - inset, -b * 0.55, HALF_L + 0.8 - inset * 2, 0);
  s.bezierCurveTo(34 - inset, b * 0.55, 28, b, 18, b);
  s.lineTo(-HALF_L + inset + 1, b);
  s.quadraticCurveTo(-HALF_L + inset, b, -HALF_L + inset, b - 0.8);
  s.closePath();
  return s;
}

function HullBand({ y0, y1, side, cap, inset = 0 }: { y0: number; y1: number; side: THREE.Material; cap: THREE.Material; inset?: number }) {
  const geo = useMemo(() => {
    const g = new THREE.ExtrudeGeometry(hullShape(inset), { depth: y1 - y0, bevelEnabled: false, curveSegments: 24 });
    g.rotateX(-Math.PI / 2);
    g.translate(0, y0, 0);
    return g;
  }, [y0, y1, inset]);
  return <mesh geometry={geo} material={[cap, side]} castShadow receiveShadow />;
}

/** Container stacks on deck; leaves the 40ft slot at bays ±3.2, row 0, tier 2 for our container. */
function DeckCargo() {
  const ref = useRef<THREE.InstancedMesh>(null);
  const items = useMemo(() => {
    const r = rng(77);
    const out: { x: number; y: number; z: number; c: string }[] = [];
    const L20 = 6.06;
    const bays = [-22.4, -16, -9.6, -3.2, 3.2, 9.6, 16, 22.4];
    const rows = [-5.2, -2.6, 0, 2.6, 5.2];
    for (const bx of bays) {
      for (const rz of rows) {
        const nearOurs = Math.abs(bx) < 4 && rz === 0;
        const bow = bx > 20;
        if (bow && Math.abs(rz) > 3) continue;
        let tiers = nearOurs ? 2 : 2 + Math.floor(r() * 3);
        if (Math.abs(bx) < 10) tiers = Math.min(tiers, 3);
        if (bow) tiers = Math.min(tiers, 2);
        for (let t = 0; t < tiers; t++) {
          out.push({ x: bx, y: HATCH_Y + CONTAINER.H / 2 + t * CONTAINER.H, z: rz, c: YARD_COLORS[Math.floor(r() * YARD_COLORS.length)] });
        }
      }
    }
    void L20;
    return out;
  }, []);
  const material = useMemo(() => cargoMaterial(30), []);
  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    const col = new THREE.Color();
    items.forEach((it, i) => {
      m.makeScale(6.0, CONTAINER.H - 0.03, CONTAINER.W - 0.02).setPosition(it.x, it.y, it.z);
      ref.current!.setMatrixAt(i, m);
      ref.current!.setColorAt(i, col.set(it.c));
    });
    ref.current!.instanceMatrix.needsUpdate = true;
    if (ref.current!.instanceColor) ref.current!.instanceColor.needsUpdate = true;
    ref.current!.computeBoundingSphere();
  }, [items]);
  return <instancedMesh ref={ref} args={[GEO.box, material, items.length]} castShadow receiveShadow />;
}

// enclosed lifeboat: rounded hull + canopy (unit-ish, ~4.6 m long)
const LIFEBOAT = (() => {
  const hull = new THREE.SphereGeometry(1, 28, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2);
  hull.scale(2.3, 0.75, 0.82);
  const canopy = new THREE.SphereGeometry(1, 28, 8, 0, Math.PI * 2, 0, Math.PI / 2);
  canopy.scale(2.05, 0.72, 0.74);
  return { hull, canopy };
})();

const HOUSE = { x: -29.5, y0: DECK_Y, y1: 19, halfX: 3.5, halfZ: 6.5 };
const DECK_LEVELS = [7.8, 10.6, 13.4, 16.2];

function Lifeboat({ z }: { z: number }) {
  const side = Math.sign(z);
  const orange = mat("#e05d1c", { rough: 0.5 });
  const canopy = mat("#ec7a2f", { rough: 0.55 });
  const band = mat("#f1f1ec", { rough: 0.6 });
  const glass = mat("#1b2226", { rough: 0.25, metal: 0.4 });
  const davit = mat("#d3d6d2", { rough: 0.55, metal: 0.3 });
  const y = 11.6;
  const x = HOUSE.x + 0.2;
  return (
    <group>
      <group position={[x, y, z]}>
        <mesh geometry={LIFEBOAT.hull} material={orange} castShadow receiveShadow />
        <mesh geometry={LIFEBOAT.canopy} material={canopy} castShadow receiveShadow />
        <mesh material={band} rotation={[Math.PI / 2, 0, 0]} scale={[2.31, 0.83, 1]}>
          <torusGeometry args={[1, 0.05, 6, 48]} />
        </mesh>
        <Box m={glass} s={[2.3, 0.14, 1.3]} position={[0.15, 0.42, 0]} shadow={false} />
        <Box m={canopy} s={[0.8, 0.34, 0.62]} position={[-0.95, 0.74, 0]} />
      </group>
      {[-1.6, 1.6].map((dx) => (
        <group key={dx}>
          <Strut a={[x + dx, DECK_LEVELS[1], side * HOUSE.halfZ]} b={[x + dx, 13.5, side * 7.05]} r={0.11} m={davit} />
          <Strut a={[x + dx, 13.5, side * 7.05]} b={[x + dx, 13.7, side * 7.5]} r={0.09} m={davit} />
          <Strut a={[x + dx, 13.65, side * 7.5]} b={[x + dx, y + 0.55, side * 7.45]} r={0.025} c="#2a2f31" shadow={false} />
        </group>
      ))}
    </group>
  );
}

/** Accommodation block: storeys of windows, deck ledges with railings, bridge on top. */
function House({ white }: { white: THREE.Material }) {
  const mats = useMemo(() => {
    const front = new THREE.MeshStandardMaterial({ map: windowsTexture(8, 5, 1), roughness: 0.6 });
    const sideA = new THREE.MeshStandardMaterial({ map: windowsTexture(4, 5, 2, true), roughness: 0.6 });
    const sideB = new THREE.MeshStandardMaterial({ map: windowsTexture(4, 5, 3, true), roughness: 0.6 });
    const rail = (len: number) => {
      const t = railingTexture();
      t.repeat.set(len / 2.4, 1);
      // alpha-to-coverage (MSAA) keeps the thin rails from vanishing in the distant mips
      return new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.05, ...CUTOUT, side: THREE.DoubleSide, roughness: 0.6 });
    };
    return { front, sideA, sideB, railLong: rail(13.9), railShort: rail(7.9) };
  }, []);
  const ledge = mat("#e3e5e1", { rough: 0.7 });
  const { x, y0, y1, halfX, halfZ } = HOUSE;
  const h = y1 - y0;
  return (
    <group>
      <mesh position={[x, y0 + h / 2, 0]} castShadow receiveShadow material={[mats.front, white, white, white, mats.sideA, mats.sideB]}>
        <boxGeometry args={[halfX * 2, h, halfZ * 2]} />
      </mesh>
      {[...DECK_LEVELS, y1].map((y) => (
        <group key={y}>
          <Box m={ledge} s={[halfX * 2 + 0.9, 0.16, halfZ * 2 + 0.9]} position={[x, y, 0]} />
          <mesh position={[x + halfX + 0.42, y + 0.55, 0]} rotation={[0, Math.PI / 2, 0]} material={mats.railLong}>
            <planeGeometry args={[halfZ * 2 + 0.9, 1]} />
          </mesh>
          {[1, -1].map((s) => (
            <mesh key={s} position={[x, y + 0.55, s * (halfZ + 0.42)]} material={mats.railShort}>
              <planeGeometry args={[halfX * 2 + 0.9, 1]} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

/** A ribbon on the water around the hull: u runs bow (0) → stern (1), v from the plating outwards. */
function washGeometry() {
  const outline = hullShape().getSpacedPoints(160);
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  const RINGS = [0, 0.35, 1];
  outline.forEach((pt, i) => {
    const a = outline[(i + outline.length - 1) % outline.length], b = outline[(i + 1) % outline.length];
    const tx = b.x - a.x, ty = b.y - a.y, l = Math.hypot(tx, ty) || 1;
    const aft = THREE.MathUtils.clamp((HALF_L + 1 - pt.x) / (HALF_L * 2), 0, 1);
    const width = 1.6 + aft * 3.2;
    for (const r of RINGS) {
      // the outline runs anticlockwise, so its outward normal is (ty, -tx)
      pos.push(pt.x + (ty / l) * (r * width - 0.15), 0.1, -(pt.y - (tx / l) * (r * width - 0.15)));
      uv.push(aft, r);
    }
  });
  const n = RINGS.length;
  for (let i = 0; i < outline.length - 1; i++)
    for (let r = 0; r < n - 1; r++) {
      const p = i * n + r;
      idx.push(p, p + 1, p + n, p + 1, p + n + 1, p + n);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  return g;
}

const FOAM_DAY = new THREE.Color("#f3f7f8");
const FOAM_DUSK = new THREE.Color("#f5cfa6");

/** White water: wash along the plating, the bow wave, and the V-shaped wake astern. */
function Foam() {
  const { state } = useJourney();
  const a = useMemo(() => {
    const wash = foamMaterial("float bow = 1.0 - smoothstep( 0.0, 0.16, vUv.x ); return ( 1.0 - vUv.y ) * ( 0.62 + 0.45 * bow + 0.2 * vUv.x );");
    wash.material.side = THREE.DoubleSide;
    const wake = foamMaterial(
      // two spreading arms and a churned core, dying away with distance
      `float s = abs( vUv.y - 0.5 ) * 2.0, spread = mix( 1.0, 0.34, vUv.x ), d = s / spread;
       float arms = exp( -pow( ( d - 0.82 ) / 0.13, 2.0 ) ) * 0.85, core = ( 1.0 - smoothstep( 0.1, 0.55, d ) ) * ( 0.25 + 0.75 * vUv.x * vUv.x );
       return max( arms, core ) * pow( vUv.x, 0.65 ) * smoothstep( 1.0, 0.985, vUv.x );`,
    );
    const length = 130;
    const trail = new THREE.PlaneGeometry(length, 40, 48, 8).rotateX(-Math.PI / 2).translate(-HALF_L - length / 2 + 1.5, 0.1, 0);
    return { wash, wake, hull: washGeometry(), trail };
  }, []);
  useFrame(() => {
    const { speed } = state.ship;
    for (const f of [a.wash, a.wake]) f.uniforms.uTint.value.copy(FOAM_DAY).lerp(FOAM_DUSK, state.dusk);
    a.wash.uniforms.uStrength.value = 0.28 + 0.72 * Math.min(1, speed * 1.2); // slop against the quay when berthed
    a.wake.uniforms.uStrength.value = Math.min(1, speed * 1.1);
  });
  return (
    <>
      <mesh geometry={a.hull} material={a.wash.material} renderOrder={2} />
      <mesh geometry={a.trail} material={a.wake.material} renderOrder={1} />
    </>
  );
}

export function Ship() {
  const { state } = useJourney();
  const root = useRef<THREE.Group>(null);

  useFrame(() => {
    const s = state.ship;
    const g = root.current;
    if (!g) return;
    g.position.set(s.x, s.y, s.z);
    g.rotation.set(s.roll, s.yaw, s.pitch, "YXZ");
  });

  const hullGreen = hullGrime("#123f2a", 0.5, 0.2, 4.7, 0.3);
  const antifoul = mat("#a1362e", { rough: 0.7 });
  const boot = mat("#1b1e20", { rough: 0.7 });
  const deck = mat("#6f7b74", { rough: 0.85 });
  const sheer = mat("#f2f2ee", { rough: 0.6 });
  const white = mat("#f3f4f1", { rough: 0.6 });

  return (
    <group ref={root}>
      <HullBand y0={-5} y1={-0.25} side={antifoul} cap={antifoul} />
      <HullBand y0={-0.25} y1={0.55} side={boot} cap={boot} />
      <HullBand y0={0.55} y1={4.7} side={hullGreen} cap={deck} />
      <HullBand y0={4.7} y1={DECK_Y} side={sheer} cap={deck} />
      {/* hatch covers */}
      {[-22.4, -16, -9.6, -3.2, 3.2, 9.6, 16, 22.4].map((x) => (
        <Box key={x} c="#4d6b5c" rough={0.8} s={[6.2, 0.3, x > 20 ? 9.5 : 13.4]} position={[x, DECK_Y + 0.15, 0]} />
      ))}
      <DeckCargo />
      {/* accommodation + bridge */}
      <House white={white} />
      <Box m={white} s={[5.2, 2.2, 15.6]} position={[-28.6, 19.4, 0]} />
      <Box c={COL.glass} metal={0.5} rough={0.15} s={[5.25, 0.9, 15.65]} position={[-28.6, 19.6, 0]} shadow={false} />
      <Box m={white} s={[3, 0.4, 4]} position={[-29, 20.7, 0]} />
      <Strut a={[-29, 20.8, 0]} b={[-29, 25.5, 0]} r={0.12} c="#dcdcd6" />
      <Box c="#2f3437" s={[2.6, 0.2, 0.3]} position={[-29, 24.6, 0]} />
      {/* funnel in brand colours */}
      <SoftBox c={COL.green700} rough={0.5} s={[3.4, 7, 3.6]} position={[-33.6, 17.6, 0]} />
      <Box c={COL.saffron} rough={0.5} s={[3.45, 1.1, 3.65]} position={[-33.6, 19.4, 0]} />
      <Box c="#1c1f21" s={[3.3, 0.5, 3.5]} position={[-33.6, 21.2, 0]} />
      {/* lifeboats on their davits */}
      {[7.45, -7.45].map((z) => (
        <Lifeboat key={z} z={z} />
      ))}
      {/* bow mast + forecastle */}
      <Box m={white} s={[6, 1.2, 9]} position={[31, DECK_Y + 0.6, 0]} />
      <Strut a={[30, DECK_Y + 1.2, 0]} b={[30, DECK_Y + 9, 0]} r={0.14} c="#e0e0da" />
      <Foam />
    </group>
  );
}

// ---------------------------------------------------------------- gulls

/** Gull silhouette (forward = +x, span ≈ 1.3 m): white body, grey M-shaped wings, black tips. */
function gullGeometry() {
  const pos: number[] = [];
  const col: number[] = [];
  const white = new THREE.Color("#f4f5f3");
  const grey = new THREE.Color("#b3b9bd");
  const tip = new THREE.Color("#26282a");
  const tri = (a: number[], b: number[], c: number[], ca: THREE.Color, cb: THREE.Color, cc: THREE.Color) => {
    pos.push(...a, ...b, ...c);
    col.push(ca.r, ca.g, ca.b, cb.r, cb.g, cb.b, cc.r, cc.g, cc.b);
  };
  // body (a flat diamond with a little keel)
  tri([0.32, 0, 0], [-0.05, 0.03, 0.07], [-0.36, 0, 0], white, white, white);
  tri([0.32, 0, 0], [-0.36, 0, 0], [-0.05, 0.03, -0.07], white, white, white);
  tri([-0.3, 0, 0], [-0.46, 0, 0.08], [-0.46, 0, -0.08], white, white, white);
  for (const s of [1, -1]) {
    const rootL = [0.1, 0.02, 0.05 * s], rootT = [-0.14, 0.02, 0.05 * s];
    const elbowL = [0.06, 0.12, 0.34 * s], elbowT = [-0.13, 0.11, 0.32 * s];
    const tipP = [-0.2, 0.02, 0.68 * s];
    tri(rootL, rootT, elbowT, white, white, grey);
    tri(rootL, elbowT, elbowL, white, grey, grey);
    tri(elbowL, elbowT, tipP, grey, grey, tip);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  return g;
}

/** A handful of gulls wheeling over the ship (they follow it out to sea). */
export function Gulls({ count = 11 }: { count?: number }) {
  const { state, calm } = useJourney();
  const ref = useRef<THREE.InstancedMesh>(null);
  const birds = useMemo(() => {
    const r = rng(303);
    return Array.from({ length: count }, (_, i) => {
      const rad = 12 + r() * 30;
      const dir = r() < 0.7 ? 1 : -1;
      return {
        ox: -24 + r() * 50,
        oz: -14 + r() * 28,
        r: rad,
        w: (dir * (7 + r() * 4)) / rad, // ~7–11 m/s airspeed
        h: 11 + r() * 18,
        phase: r() * Math.PI * 2 + i,
        size: 0.95 + r() * 0.3,
      };
    });
  }, [count]);
  const { geo, material, uTime } = useMemo(() => {
    const geo = gullGeometry();
    const phases = new Float32Array(count);
    birds.forEach((b, i) => (phases[i] = b.phase));
    geo.setAttribute("aPhase", new THREE.InstancedBufferAttribute(phases, 1));
    const uTime = { value: 0 };
    const material = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.85 });
    material.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = uTime;
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", "#include <common>\nuniform float uTime;\nattribute float aPhase;")
        .replace(
          "#include <begin_vertex>",
          `#include <begin_vertex>
          {
            // bursts of flapping between long glides
            float burst = smoothstep(0.15, 0.7, sin(uTime * 0.55 + aPhase * 2.3));
            float span = abs(position.z) / 0.68;
            transformed.y += sin(uTime * 7.5 + aPhase * 5.0) * span * span * 0.42 * burst;
          }`,
        );
    };
    material.customProgramCacheKey = () => "gull";
    return { geo, material, uTime };
  }, [birds, count]);

  const m4 = useMemo(() => new THREE.Matrix4(), []);
  const q = useMemo(() => new THREE.Quaternion(), []);
  const e = useMemo(() => new THREE.Euler(), []);
  const p = useMemo(() => new THREE.Vector3(), []);
  const sc = useMemo(() => new THREE.Vector3(), []);

  useFrame(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const t = calm ? 0 : state.time;
    uTime.value = t;
    const ship = state.ship;
    birds.forEach((b, i) => {
      const a = b.phase + t * b.w;
      const cx = ship.x + b.ox;
      const cz = ship.z + b.oz;
      p.set(cx + Math.cos(a) * b.r, SEA_Y + b.h + Math.sin(t * 0.4 + b.phase) * 1.4, cz + Math.sin(a) * b.r);
      const sg = Math.sign(b.w);
      const dx = -Math.sin(a) * sg;
      const dz = Math.cos(a) * sg;
      const yaw = Math.atan2(-dz, dx);
      // bank into the turn: the inner wing dips
      const inner = Math.sin(yaw) * -Math.cos(a) + Math.cos(yaw) * -Math.sin(a);
      e.set(0.38 * Math.sign(inner), yaw, 0, "YXZ");
      q.setFromEuler(e);
      sc.setScalar(b.size);
      mesh.setMatrixAt(i, m4.compose(p, q, sc));
    });
    mesh.instanceMatrix.needsUpdate = true;
  });

  return <instancedMesh ref={ref} args={[geo, material, count]} frustumCulled={false} />;
}
