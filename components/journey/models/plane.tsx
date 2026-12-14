"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { mergeGeometries, toCreasedNormals } from "three/examples/jsm/utils/BufferGeometryUtils.js";

import { useJourney } from "../context";
import { COL, GEO, mergeParts, strutPart, type Part } from "../kit";

const HALF = 14; // fuselage runs from x = -14 (tail) to x = 14 (nose)
const WHITE = "#f4f5f3";

/** One cross-section of a wing or fin: leading edge position, chord length and thickness. */
type Section = { x: number; y: number; z: number; chord: number; thick: number };

/** Stretches an aerofoil between two sections. `up` is the direction of its thickness. */
function loft(a: Section, b: Section, up: "y" | "z") {
  const profile = [
    [0, 0], [0.07, 0.3], [0.3, 0.5], [0.65, 0.3],
    [1, 0.02], [0.65, -0.14], [0.3, -0.3], [0.07, -0.24],
  ];
  const ring = (s: Section) =>
    profile.map(([u, v]) => [s.x - u * s.chord, s.y + (up === "y" ? v * s.thick : 0), s.z + (up === "z" ? v * s.thick : 0)]);
  const ra = ring(a), rb = ring(b);
  const pos: number[] = [];
  for (let i = 0; i < profile.length; i++) {
    const j = (i + 1) % profile.length;
    pos.push(...ra[i], ...ra[j], ...rb[j], ...ra[i], ...rb[j], ...rb[i]);
    if (i > 0 && i < profile.length - 1) pos.push(...rb[0], ...rb[i], ...rb[i + 1]); // tip cap
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2));
  return toCreasedNormals(g, 0.7);
}

/** A body of revolution along +X from [x, radius] pairs. */
function lathe(profile: [number, number][], segments: number) {
  const g = new THREE.LatheGeometry(profile.map(([x, r]) => new THREE.Vector2(r, x)), segments);
  return g.rotateZ(-Math.PI / 2);
}

function fuselageGeometry() {
  const g = lathe(
    [[-14, 0.12], [-13, 0.4], [-11, 0.86], [-8.5, 1.3], [-6, 1.6], [-3.5, 1.75], [9, 1.75], [10.8, 1.64], [12.2, 1.36], [13.2, 0.95], [13.8, 0.5], [14, 0.02]],
    32,
  );
  const p = g.attributes.position;
  const uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    // texture runs tail → nose along U and around the body along V
    uv.setXY(i, (x + HALF) / (2 * HALF), uv.getX(i));
    // the underside sweeps up towards the tail
    const k = Math.max(0, (-4 - x) / 10);
    p.setY(i, p.getY(i) + k * k * 1.2);
  }
  g.computeVertexNormals();
  return g;
}

/** Livery: white body, green belly with an orange line, cockpit windows. */
function liveryTexture() {
  const W = 1024, H = 512;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d")!;
  // around the body: left side at H/2, top at H/4, belly at 3H/4, right side on the seam
  const X = (x: number) => ((x + HALF) / (2 * HALF)) * W;
  g.fillStyle = WHITE;
  g.fillRect(0, 0, W, H);
  g.fillStyle = COL.green700;
  g.fillRect(0, H * 0.61, W, H * 0.28);
  g.fillStyle = COL.saffron;
  g.fillRect(0, H * 0.592, W, H * 0.018);
  g.fillRect(0, H * 0.89, W, H * 0.018);
  // cockpit windows wrap over the top of the nose, split by thin frames
  g.fillStyle = "#16222a";
  g.fillRect(X(11.5), H * 0.1, X(12.35) - X(11.5), H * 0.3);
  g.fillStyle = WHITE;
  for (const y of [0.17, 0.245, 0.32]) g.fillRect(X(11.4), H * y, X(12.5) - X(11.4), H * 0.01);
  // freight door outlines
  g.strokeStyle = "rgba(60,70,74,0.4)";
  g.lineWidth = 2;
  for (const y of [0.4, 0.9]) g.strokeRect(X(-7.6), H * y, X(-5.4) - X(-7.6), H * 0.17);
  g.font = "700 46px Arial, sans-serif";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillStyle = COL.green700;
  const letter = (y: number, sx: number, sy: number) => {
    g.save();
    g.translate(X(7.4), y); // ahead of the wing, which would hide it
    g.scale(sx, sy);
    g.fillText("AIR CARGO", 0, 0);
    g.restore();
  };
  letter(H * 0.5, -1, 1);
  letter(H * 0.02, 1, -1);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  return t;
}

/** Wings, tail and engines, merged into one draw call. */
function airframeGeometry() {
  const parts: Part[] = [];
  const add = (g: THREE.BufferGeometry, c: string, p: [number, number, number] = [0, 0, 0]) => parts.push({ g, p, c });
  const nacelle = lathe([[-1.9, 0.42], [-0.8, 0.72], [0.6, 0.86], [1.4, 0.84], [1.65, 0.74]], 16);
  for (const s of [1, -1]) {
    const tip: Section = { x: -4.8, y: 0.5, z: 16 * s, chord: 1.9, thick: 0.22 };
    add(loft({ x: 4, y: -1, z: 0.9 * s, chord: 7, thick: 1 }, tip, "y"), "#e7eaea");
    add(loft(tip, { x: -6, y: 2.2, z: 16.5 * s, chord: 1, thick: 0.14 }, "z"), COL.saffron);
    add(loft({ x: -9.6, y: 1.1, z: 0.4 * s, chord: 3.4, thick: 0.4 }, { x: -12.3, y: 1.6, z: 5.8 * s, chord: 1.5, thick: 0.16 }, "y"), "#e7eaea");
    for (const z of [5.6, 10.2]) {
      const k = (z - 0.9) / 15.1; // how far out along the wing
      const lead = 4 - 8.8 * k;
      const wingY = -1 + 1.5 * k;
      const y = wingY - 1.2;
      add(nacelle, WHITE, [lead + 0.4, y, z * s]);
      parts.push({ g: GEO.cyl, p: [lead + 2, y, z * s], r: [0, 0, Math.PI / 2], s: [1.5, 0.08, 1.5], c: "#232b30" });
      parts.push({ g: GEO.cylLow, p: [lead - 1.6, y, z * s], r: [0, 0, Math.PI / 2], s: [0.72, 1.4, 0.72], c: COL.steelDark });
      parts.push(strutPart([lead + 0.6, y + 0.7, z * s], [lead - 1.6, wingY, z * s], 0.16, "#dfe3e3"));
    }
  }
  add(loft({ x: -8, y: 1.4, z: 0, chord: 5, thick: 0.5 }, { x: -12.6, y: 7, z: 0, chord: 2.3, thick: 0.2 }, "z"), COL.saffron);
  return mergeParts(parts, true);
}

/** Four vapour trails that thin out behind the engines. */
function trailGeometry() {
  const length = 70;
  const geos = [-10.2, -5.6, 5.6, 10.2].map((z) => {
    const g = new THREE.CylinderGeometry(0.22, 0.55, length, 8, 6, true);
    return g.rotateZ(-Math.PI / 2).translate(-4 - length / 2, -1.6, z);
  });
  const g = mergeGeometries(geos)!;
  const p = g.attributes.position;
  const col = new Float32Array(p.count * 4);
  for (let i = 0; i < p.count; i++) {
    const t = THREE.MathUtils.clamp((-4 - p.getX(i)) / length, 0, 1);
    col.set([1, 1, 1, 0.4 * (1 - t) * (1 - t)], i * 4);
  }
  g.setAttribute("color", new THREE.BufferAttribute(col, 4));
  return g;
}

export function CargoPlane() {
  const { state } = useJourney();
  const ref = useRef<THREE.Group>(null);
  const a = useMemo(
    () => ({
      body: fuselageGeometry(),
      frame: airframeGeometry(),
      trail: trailGeometry(),
      bodyMat: new THREE.MeshStandardMaterial({ map: liveryTexture(), roughness: 0.42, metalness: 0.05 }),
      // double-sided: the mirrored wing halves have opposite windings
      frameMat: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.45, metalness: 0.08, side: THREE.DoubleSide }),
      trailMat: new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false }),
    }),
    [],
  );
  useFrame(() => {
    const p = state.plane;
    const g = ref.current;
    if (!g) return;
    g.visible = p.visible;
    g.position.set(p.x, p.y, p.z);
    g.rotation.set(p.bank, p.yaw, 0.05, "YXZ");
  });
  return (
    <group ref={ref} visible={false} scale={1.3}>
      <mesh geometry={a.body} material={a.bodyMat} />
      <mesh geometry={a.frame} material={a.frameMat} />
      <mesh geometry={a.trail} material={a.trailMat} />
    </group>
  );
}
