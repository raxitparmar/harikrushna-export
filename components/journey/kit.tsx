"use client";

import * as THREE from "three";
import type { ThreeElements } from "@react-three/fiber";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/** Brand + scene palette (linear-safe hex, converted by three's colour management). */
export const COL = {
  green900: "#0b3d24",
  green800: "#0f4a2c",
  green700: "#145a36",
  green600: "#1b6e43",
  green500: "#23854f",
  leaf: "#5c9a3c",
  leafDark: "#3f7a2e",
  saffron: "#f07b16",
  saffronDeep: "#d9640c",
  cream: "#f6f1e6",
  white: "#f4f5f2",
  steel: "#9aa3a7",
  steelDark: "#5f686d",
  rubber: "#1f2224",
  glass: "#1c2c36",
  asphalt: "#4a4f52",
  concrete: "#c9c6bd",
  jute: "#c9a46a",
  pallet: "#b08552",
};

// ---------------------------------------------------------------- shared geometry

export const GEO = {
  box: new THREE.BoxGeometry(1, 1, 1),
  cyl: new THREE.CylinderGeometry(0.5, 0.5, 1, 20),
  cylLow: new THREE.CylinderGeometry(0.5, 0.5, 1, 10),
  sphere: new THREE.SphereGeometry(0.5, 18, 12),
  ico: new THREE.IcosahedronGeometry(0.5, 1),
  ico0: new THREE.IcosahedronGeometry(0.5, 0),
  cone: new THREE.ConeGeometry(0.5, 1, 7),
  rounded: new RoundedBoxGeometry(1, 1, 1, 3, 0.08),
  roundedSoft: new RoundedBoxGeometry(1, 1, 1, 4, 0.22),
};

// ---------------------------------------------------------------- shared materials

const matCache = new Map<string, THREE.Material>();

export function mat(
  color: string,
  opts: { rough?: number; metal?: number; flat?: boolean; emissive?: string; ei?: number; side?: THREE.Side } = {},
) {
  const key = `${color}|${opts.rough ?? 0.7}|${opts.metal ?? 0}|${opts.flat ? 1 : 0}|${opts.emissive ?? ""}|${opts.ei ?? 0}|${opts.side ?? 0}`;
  let m = matCache.get(key);
  if (!m) {
    m = new THREE.MeshStandardMaterial({
      color,
      roughness: opts.rough ?? 0.7,
      metalness: opts.metal ?? 0,
      flatShading: opts.flat ?? false,
      emissive: opts.emissive ? new THREE.Color(opts.emissive) : undefined,
      emissiveIntensity: opts.ei ?? 0,
      side: opts.side ?? THREE.FrontSide,
    });
    matCache.set(key, m);
  }
  return m;
}

/** Glossy clear-coated vehicle paint (cached per colour). */
export function paint(color: string, rough = 0.38) {
  const key = `paint|${color}|${rough}`;
  let m = matCache.get(key);
  if (!m) {
    m = new THREE.MeshPhysicalMaterial({ color, roughness: rough, metalness: 0.08, clearcoat: 1, clearcoatRoughness: 0.12 });
    matCache.set(key, m);
  }
  return m;
}

// ---------------------------------------------------------------- primitives

type MeshProps = Omit<ThreeElements["mesh"], "args"> & {
  /** Size (scale) of the unit primitive. */
  s?: [number, number, number];
  c?: string;
  m?: THREE.Material;
  rough?: number;
  metal?: number;
  flat?: boolean;
  shadow?: boolean;
};

function make(geo: THREE.BufferGeometry) {
  return function Prim({ s = [1, 1, 1], c = COL.white, m, rough, metal, flat, shadow = true, ...rest }: MeshProps) {
    return (
      <mesh
        geometry={geo}
        material={m ?? mat(c, { rough, metal, flat })}
        scale={s}
        castShadow={shadow}
        receiveShadow={shadow}
        {...rest}
      />
    );
  };
}

/** Unit box scaled to `s`. */
export const Box = make(GEO.box);
/** Unit cylinder (Y-up) scaled to `s` = [diameter, height, diameter]. */
export const Cyl = make(GEO.cyl);
export const CylLow = make(GEO.cylLow);
export const Ball = make(GEO.sphere);
export const RBox = make(GEO.rounded);
export const SoftBox = make(GEO.roundedSoft);

/** A thin cylinder between two points (cables, braces, rails). */
export function Strut({
  a,
  b,
  r = 0.08,
  c = COL.steel,
  m,
  shadow = true,
}: {
  a: [number, number, number];
  b: [number, number, number];
  r?: number;
  c?: string;
  m?: THREE.Material;
  shadow?: boolean;
}) {
  const va = new THREE.Vector3(...a);
  const vb = new THREE.Vector3(...b);
  const len = va.distanceTo(vb);
  const mid = va.clone().add(vb).multiplyScalar(0.5);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), vb.clone().sub(va).normalize());
  return (
    <mesh
      geometry={GEO.cylLow}
      material={m ?? mat(c, { rough: 0.5, metal: 0.3 })}
      position={mid}
      quaternion={q}
      scale={[r * 2, len, r * 2]}
      castShadow={shadow}
    />
  );
}

// ---------------------------------------------------------------- static merging

type V3 = [number, number, number];
export type Part = {
  g: THREE.BufferGeometry;
  p: V3;
  s?: V3;
  r?: V3;
  q?: THREE.Quaternion;
  c?: string | THREE.Color;
};

/** A unit-cylinder part spanning a → b (radius r), for `mergeParts`. */
export function strutPart(a: V3, b: V3, r: number, c?: string | THREE.Color): Part {
  const va = new THREE.Vector3(...a);
  const vb = new THREE.Vector3(...b);
  const dir = vb.clone().sub(va);
  const len = dir.length();
  const mid = va.add(vb).multiplyScalar(0.5);
  return {
    g: GEO.cylLow,
    p: [mid.x, mid.y, mid.z],
    s: [r * 2, len, r * 2],
    q: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize()),
    c,
  };
}

/**
 * Bakes many static primitives into one geometry (one draw call per material).
 * With `colors`, each part's colour becomes a vertex colour.
 */
export function mergeParts(parts: Part[], colors = false) {
  const m = new THREE.Matrix4();
  const e = new THREE.Euler();
  const pos = new THREE.Vector3();
  const scl = new THREE.Vector3();
  const col = new THREE.Color();
  const geos = parts.map((pt) => {
    const g = pt.g.index ? pt.g.toNonIndexed() : pt.g.clone();
    for (const name of Object.keys(g.attributes)) if (!["position", "normal", "uv"].includes(name)) g.deleteAttribute(name);
    const q = pt.q ?? new THREE.Quaternion().setFromEuler(e.set(...(pt.r ?? [0, 0, 0])));
    m.compose(pos.set(...pt.p), q, scl.set(...(pt.s ?? [1, 1, 1])));
    g.applyMatrix4(m);
    if (colors) {
      col.set(pt.c ?? "#ffffff");
      const n = g.attributes.position.count;
      const arr = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) arr.set([col.r, col.g, col.b], i * 3);
      g.setAttribute("color", new THREE.BufferAttribute(arr, 3));
    }
    return g;
  });
  const merged = mergeGeometries(geos)!;
  merged.computeBoundingSphere();
  return merged;
}

/** Deterministic pseudo-random generator so the scenery is identical on every load. */
export function rng(seed: number) {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}
