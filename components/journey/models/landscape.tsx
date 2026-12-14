"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";

import { useJourney } from "../context";
import { Box, COL, GEO, type Part, mat, mergeParts, rng } from "../kit";
import { COAST_X } from "../timeline";
import { corrugationNormal, facadeSignTexture, fieldsTexture, roadTexture, signTexture } from "../textures";
import { photos } from "../photos";
import { addGroundDetail, addGroundPhoto, CUTOUT, leafCrownGeometry, leafMaterials, sharedDetailTexture, weathered, WIND } from "../realism";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Pallet } from "./truck";

const ROAD_X0 = -90;
const ROAD_X1 = 275;

// ---------------------------------------------------------------- ground, fields, road

export function Ground() {
  const mats = useMemo(() => {
    const fieldsMat = addGroundPhoto(new THREE.MeshStandardMaterial({ color: "#d3c8b2", roughness: 1 }), { photo: photos.soil, tile: 3.2, bump: 0.9, grass: true });
    const vergeMat = addGroundPhoto(new THREE.MeshStandardMaterial({ color: "#a58d68", roughness: 1 }), { photo: photos.verge, tile: 2.4, fade: [6.1, 7.5] });
    const roadMat = addGroundPhoto(new THREE.MeshStandardMaterial({ color: "#fff3e2", roughness: 0.95 }), { photo: photos.asphalt, tile: 3, bump: 0.7, grain: 0.8, sand: 3.95 });
    return { fieldsMat, vergeMat, roadMat };
  }, []);
  const fields = useMemo(() => {
    const t = fieldsTexture();
    t.repeat.set(348 / 230, 520 / 230);
    return t;
  }, []);
  const road = useMemo(() => {
    const t = roadTexture();
    t.repeat.set((ROAD_X1 - ROAD_X0) / 12, 1);
    return t;
  }, []);
  const w = COAST_X + 200;
  return (
    <group>
      {/* farmland */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[(COAST_X - 200) / 2, 0, -60]} receiveShadow>
        <planeGeometry args={[w, 520]} />
        <primitive object={mats.fieldsMat} attach="material" map={fields} />
      </mesh>
      {/* dusty verges */}
      {[5.9, -5.9].map((z) => (
        <mesh key={z} rotation={[-Math.PI / 2, 0, 0]} position={[(ROAD_X0 + COAST_X) / 2, 0.012, z]} receiveShadow>
          <planeGeometry args={[COAST_X - ROAD_X0, 3]} />
          <primitive object={mats.vergeMat} attach="material" />
        </mesh>
      ))}
      {/* highway */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[(ROAD_X0 + ROAD_X1) / 2, 0.02, 0]} receiveShadow>
        <planeGeometry args={[ROAD_X1 - ROAD_X0, 9]} />
        <primitive object={mats.roadMat} attach="material" map={road} />
      </mesh>
    </group>
  );
}

// ---------------------------------------------------------------- trees

function inBlocked(x: number, z: number) {
  if (x > -44 && x < -4 && z < -6 && z > -32) return true; // packhouse yard
  if (z > -9 && z < 9) return true; // road corridor
  if (z > 0 && z < 44 && x < COAST_X) return x > -40 && x < 20 ? true : z < 34; // keep the camera side open
  if (x > 34 && x < 96 && z < -10 && z > -36) return true; // village
  if (x > COAST_X - 6) return true;
  return false;
}

/** Tapered trunk with three limbs reaching into the crown (unit height). */
function trunkGeometry() {
  const parts: THREE.BufferGeometry[] = [];
  const trunk = new THREE.CylinderGeometry(0.3, 0.5, 1, 9, 1);
  trunk.translate(0, 0.5, 0);
  parts.push(trunk);
  for (let k = 0; k < 3; k++) {
    const limb = new THREE.CylinderGeometry(0.1, 0.2, 0.55, 6, 1);
    limb.translate(0, 0.27, 0);
    limb.rotateZ(0.75);
    limb.rotateY((k * Math.PI * 2) / 3 + 0.4);
    limb.translate(0, 0.8, 0);
    parts.push(limb);
  }
  const merged = mergeGeometries(parts.map((p) => p.toNonIndexed()));
  merged.computeVertexNormals();
  return merged;
}

export function Trees() {
  const trunks = useRef<THREE.InstancedMesh>(null);
  const crowns = useRef<THREE.InstancedMesh>(null);
  const shadowCrowns = useRef<THREE.InstancedMesh>(null);
  const assets = useMemo(() => {
    const { leaf, depth } = leafMaterials(photos.leaves);
    return {
      crown: leafCrownGeometry(84, 4, { lobed: true }),
      // cheaper stand-in drawn only by the sun's shadow camera (layer 1)
      shadowCrown: leafCrownGeometry(24, 4, { lobed: true, size: 1.6 }),
      trunk: trunkGeometry(),
      leaf,
      depth,
      bark: new THREE.MeshStandardMaterial({ color: "#5a4a3b", roughness: 1 }),
    };
  }, []);
  const items = useMemo(() => {
    const r = rng(11);
    const out: { x: number; z: number; s: number; c: THREE.Color; kind: number }[] = [];
    // tints over the photographed leaves: neem, babool and mango, some dustier than others
    const greens = ["#b4bfa6", "#9db08f", "#bdb994", "#8ba083", "#c2bd98", "#7f9479", "#a8b59b"];
    // roadside neem rows
    for (let x = ROAD_X0 + 4; x < COAST_X - 8; x += 7 + r() * 6) {
      if (r() < 0.25) continue;
      const z = -9.5 - r() * 2.5;
      if (!inBlocked(x, z)) out.push({ x, z, s: 0.9 + r() * 0.5, c: new THREE.Color(greens[Math.floor(r() * greens.length)]), kind: 0 });
    }
    // scattered farm trees
    let n = 0;
    while (out.length < 340 && n++ < 4000) {
      const x = ROAD_X0 - 40 + r() * (COAST_X - ROAD_X0 + 30);
      const side = r() < 0.78 ? -1 : 1;
      const z = side * (12 + Math.pow(r(), 1.6) * 150);
      if (inBlocked(x, z)) continue;
      out.push({ x, z, s: 0.7 + r() * 0.9, c: new THREE.Color(greens[Math.floor(r() * greens.length)]), kind: r() < 0.3 ? 1 : 0 });
    }
    return out;
  }, []);

  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const e = new THREE.Euler();
    items.forEach((t, i) => {
      const h = 2.6 * t.s * (t.kind ? 1.35 : 1);
      e.set((Math.sin(t.x * 3.1) * 0.04), t.x * 1.7, Math.cos(t.z * 2.3) * 0.04);
      q.setFromEuler(e);
      m.compose(new THREE.Vector3(t.x, 0, t.z), q, new THREE.Vector3(0.42 * t.s, h, 0.42 * t.s));
      trunks.current!.setMatrixAt(i, m);
      const cw = (t.kind ? 3.6 : 5.6) * t.s;
      const ch = (t.kind ? 5.6 : 3.9) * t.s;
      q.setFromEuler(e.set(0, t.x * 1.7 + t.z, 0));
      m.compose(new THREE.Vector3(t.x, h + ch * 0.28, t.z), q, new THREE.Vector3(cw, ch, cw));
      crowns.current!.setMatrixAt(i, m);
      shadowCrowns.current!.setMatrixAt(i, m);
      crowns.current!.setColorAt(i, t.c);
    });
    trunks.current!.instanceMatrix.needsUpdate = true;
    crowns.current!.instanceMatrix.needsUpdate = true;
    shadowCrowns.current!.instanceMatrix.needsUpdate = true;
    shadowCrowns.current!.layers.set(1);
    shadowCrowns.current!.computeBoundingSphere();
    if (crowns.current!.instanceColor) crowns.current!.instanceColor.needsUpdate = true;
    trunks.current!.computeBoundingSphere();
    crowns.current!.computeBoundingSphere();
  }, [items]);

  return (
    <group>
      <instancedMesh ref={trunks} args={[assets.trunk, assets.bark, items.length]} castShadow receiveShadow />
      <instancedMesh ref={crowns} args={[assets.crown, assets.leaf, items.length]} receiveShadow />
      <instancedMesh
        ref={shadowCrowns}
        args={[assets.shadowCrown, assets.leaf, items.length]}
        customDepthMaterial={assets.depth}
        castShadow
      />
    </group>
  );
}

/** Rows of low crops (cotton / groundnut) in plots on the camera side of the highway. */
export function Crops() {
  const ref = useRef<THREE.InstancedMesh>(null);
  const assets = useMemo(() => {
    const { leaf } = leafMaterials(photos.crop);
    return { geo: leafCrownGeometry(9, 12, { size: 1.15, upward: 0.65 }), leaf };
  }, []);
  const items = useMemo(() => {
    const r = rng(61);
    const out: { x: number; z: number; s: number; c: THREE.Color }[] = [];
    const greens = ["#a9b893", "#b8b88e", "#93a884", "#b1b187", "#9cae8c"];
    // plots along both sides of the road; every third plot is left bare / stubble
    const plots: { x0: number; w: number; z0: number; z1: number }[] = [];
    let k = 0;
    for (let x0 = -78; x0 < COAST_X - 12; k++) {
      const w = 18 + r() * 22;
      if (k % 3 !== 1) plots.push({ x0, w, z0: 8.6, z1: 8.6 + 16 + r() * 14 });
      x0 += w + 1.5;
    }
    k = 0;
    for (let x0 = -60; x0 < COAST_X - 12; k++) {
      const w = 16 + r() * 20;
      if (k % 3 !== 2) plots.push({ x0, w, z0: -26 - r() * 6, z1: -10.6 });
      x0 += w + 1.5;
    }
    for (const plot of plots) {
      const { x0, w, z0, z1 } = plot;
      const rowGap = 1.05 + r() * 0.25;
      const plantGap = 0.8 + r() * 0.2;
      const tint = greens[Math.floor(r() * greens.length)];
      const size = 0.7 + r() * 0.35;
      for (let z = z0 + 0.6; z < z1; z += rowGap) {
        for (let x = x0 + 0.6; x < x0 + w - 0.6; x += plantGap) {
          if (r() < 0.06 || (z < 0 && inBlocked(x, z))) continue;
          const c = new THREE.Color(tint).multiplyScalar(0.88 + r() * 0.24);
          out.push({ x: x + (r() - 0.5) * 0.25, z: z + (r() - 0.5) * 0.2, s: size * (0.8 + r() * 0.4), c });
        }
      }
    }
    return out;
  }, []);
  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const e = new THREE.Euler();
    items.forEach((it, i) => {
      q.setFromEuler(e.set(0, it.x * 7.1 + it.z * 3.3, 0));
      m.compose(new THREE.Vector3(it.x, it.s * 0.38, it.z), q, new THREE.Vector3(it.s, it.s * 0.75, it.s));
      ref.current!.setMatrixAt(i, m);
      ref.current!.setColorAt(i, it.c);
    });
    ref.current!.instanceMatrix.needsUpdate = true;
    if (ref.current!.instanceColor) ref.current!.instanceColor.needsUpdate = true;
    ref.current!.computeBoundingSphere();
  }, [items]);
  return <instancedMesh ref={ref} args={[assets.geo, assets.leaf, items.length]} receiveShadow />;
}

// ---------------------------------------------------------------- roadside grass

/** Moves the shared wind clock that stirs the leaves and the grass. */
export function Breeze() {
  const { calm } = useJourney();
  useFrame((_, dt) => {
    if (!calm) WIND.value += Math.min(dt, 0.1);
  });
  return null;
}

/** Two crossed cards per tuft; each instance picks one of the four tufts in the photo strip. */
function tuftGeometry() {
  const a = new THREE.PlaneGeometry(1, 1).translate(0, 0.47, 0);
  const b = a.clone().rotateY(Math.PI / 2);
  const g = mergeGeometries([a, b])!;
  // lit like the ground it grows from, whichever way the card faces
  const n = g.attributes.normal;
  for (let i = 0; i < n.count; i++) n.setXYZ(i, 0, 1, 0);
  return g;
}

function tuftMaterial() {
  const m = new THREE.MeshStandardMaterial({ map: photos.tufts, alphaTest: 0.36, ...CUTOUT, roughness: 1, side: THREE.DoubleSide });
  m.onBeforeCompile = (shader) => {
    shader.uniforms.uWind = WIND;
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nattribute float tuft;\nuniform float uWind;")
      .replace("#include <uv_vertex>", "#include <uv_vertex>\nvMapUv = vec2( ( vMapUv.x + tuft ) * 0.25, 1.0 - vMapUv.y );")
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
        {
          vec2 at = instanceMatrix[3].xz;
          float bend = position.y * position.y;
          transformed.x += ( sin( uWind * 1.6 + at.x * 0.35 + at.y * 0.2 ) * 0.09 + sin( uWind * 4.1 + at.x * 2.0 ) * 0.025 ) * bend;
        }`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <normal_fragment_begin>", "float faceDirection = 1.0;\nvec3 normal = normalize( vNormal );\nvec3 nonPerturbedNormal = normal;")
      .replace("#include <lights_physical_fragment>", "#include <lights_physical_fragment>\nmaterial.specularF90 = 0.2;");
  };
  m.customProgramCacheKey = () => "grass-tufts";
  return m;
}

/** Wild grass along the verges and field edges, in drifts rather than an even carpet. */
export function RoadsideGrass() {
  const ref = useRef<THREE.InstancedMesh>(null);
  const assets = useMemo(() => {
    const r = rng(83);
    const items: { x: number; z: number; s: number; rot: number; kind: number; c: THREE.Color }[] = [];
    const tints = ["#ffffff", "#f3ead0", "#e9e2bd", "#dfe6c8", "#fff3d2"];
    const add = (x: number, z: number, s: number) =>
      items.push({ x, z, s, rot: r() * Math.PI, kind: Math.floor(r() * 4), c: new THREE.Color(tints[Math.floor(r() * tints.length)]).multiplyScalar(0.8 + r() * 0.3) });
    for (const side of [1, -1]) {
      for (let x = ROAD_X0; x < COAST_X - 4; x += 0.16) {
        // drifts: long stretches thin out to bare sand and back
        const density = 0.45 + 0.4 * Math.sin(x * 0.21 + side) + 0.25 * Math.sin(x * 0.67 + side * 2);
        if (r() > density) continue;
        if (side < 0 && x > -45 && x < -2) continue; // packhouse yard
        add(x + r() * 0.2, side * (5.9 + Math.pow(r(), 0.7) * 2.9), 0.34 + r() * 0.42);
      }
    }
    // weeds between the crops and over the bare plots
    for (let i = 0; i < 900; i++) {
      const x = ROAD_X0 + r() * (COAST_X - ROAD_X0 - 6);
      const z = 8.8 + Math.pow(r(), 1.3) * 22;
      add(x, z, 0.26 + r() * 0.34);
    }
    const geo = tuftGeometry();
    geo.setAttribute("tuft", new THREE.InstancedBufferAttribute(new Float32Array(items.map((i) => i.kind)), 1));
    return { geo, items, material: tuftMaterial() };
  }, []);
  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const up = new THREE.Vector3(0, 1, 0);
    assets.items.forEach((t, i) => {
      m.compose(new THREE.Vector3(t.x, 0, t.z), q.setFromAxisAngle(up, t.rot), new THREE.Vector3(t.s * 1.15, t.s, t.s * 1.15));
      ref.current!.setMatrixAt(i, m);
      ref.current!.setColorAt(i, t.c);
    });
    ref.current!.instanceMatrix.needsUpdate = true;
    if (ref.current!.instanceColor) ref.current!.instanceColor.needsUpdate = true;
    ref.current!.computeBoundingSphere();
  }, [assets]);
  return <instancedMesh ref={ref} args={[assets.geo, assets.material, assets.items.length]} receiveShadow />;
}

// ---------------------------------------------------------------- wind turbines (Saurashtra wind belt)

function Turbine({ x, z, h, phase }: { x: number; z: number; h: number; phase: number }) {
  const { calm } = useJourney();
  const rotor = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    if (rotor.current && !calm) rotor.current.rotation.x += dt * 0.9;
  });
  const white = mat("#f2f3f0", { rough: 0.55 });
  return (
    <group position={[x, 0, z]} rotation={[0, 0.5, 0]}>
      <mesh position={[0, h / 2, 0]} castShadow material={white}>
        <cylinderGeometry args={[0.55, 1.25, h, 14]} />
      </mesh>
      <Box m={white} s={[4, 2.2, 2.2]} position={[-0.6, h + 0.6, 0]} />
      <group ref={rotor} position={[1.6, h + 0.6, 0]} rotation={[phase, 0, 0]}>
        <mesh geometry={GEO.sphere} material={white} scale={[1.6, 1.6, 1.6]} />
        {[0, 1, 2].map((k) => (
          <group key={k} rotation={[(k * Math.PI * 2) / 3, 0, 0]}>
            <mesh geometry={GEO.box} material={white} position={[0.2, h * 0.27, 0]} scale={[0.25, h * 0.52, 1.5]} castShadow />
          </group>
        ))}
      </group>
    </group>
  );
}

export function Turbines() {
  const list = [
    { x: -70, z: -95, h: 42 },
    { x: -20, z: -120, h: 46 },
    { x: 18, z: -82, h: 40 },
    { x: 62, z: -105, h: 44 },
    { x: 104, z: -88, h: 42 },
    { x: 140, z: -130, h: 46 },
    { x: -110, z: -140, h: 44 },
  ];
  return (
    <group>
      {list.map((t, i) => (
        <Turbine key={i} {...t} phase={i * 0.7} />
      ))}
    </group>
  );
}

// ---------------------------------------------------------------- hills on the horizon

function hillGeometry(seed: number) {
  const g = new THREE.SphereGeometry(0.5, 56, 20, 0, Math.PI * 2, 0, Math.PI / 2);
  const p = g.attributes.position as THREE.BufferAttribute;
  const col: number[] = [];
  const v = new THREE.Vector3();
  const low = new THREE.Color("#5c6a42");
  const high = new THREE.Color("#8c8460");
  const c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const n =
      Math.sin(v.x * 9 + seed) * Math.cos(v.z * 7 - seed) * 0.05 +
      Math.sin(v.x * 23 + v.z * 17 + seed * 2) * 0.018 +
      Math.sin(v.z * 41 - v.x * 29) * 0.007;
    const k = 1 + (v.y > 0.01 ? n * 2.2 : 0);
    v.set(v.x * k, Math.max(0, v.y * (k + n)), v.z * k);
    p.setXYZ(i, v.x, v.y, v.z);
    const t = THREE.MathUtils.clamp(v.y * 1.9 + n * 3 + 0.1, 0, 1);
    c.copy(low).lerp(high, t);
    col.push(c.r, c.g, c.b);
  }
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  return g;
}

export function Hills() {
  const items = useMemo(() => {
    const r = rng(5);
    // inland only — anything past the coastline would read as an island
    return Array.from({ length: 16 }, () => ({
      x: -320 + r() * (COAST_X + 200),
      z: -230 - r() * 120,
      sx: 60 + r() * 90,
      sy: 14 + r() * 22,
      sz: 40 + r() * 50,
      rot: r() * Math.PI,
    }));
  }, []);
  const geos = useMemo(() => [hillGeometry(1.3), hillGeometry(4.7), hillGeometry(8.1)], []);
  const m = useMemo(
    () => addGroundDetail(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }), sharedDetailTexture(), { fine: 6, mid: 30, coarse: 140, strength: 1.3 }),
    [],
  );
  return (
    <group>
      {items.map((h, i) => (
        <mesh key={i} geometry={geos[i % 3]} material={m} position={[h.x, -0.5, h.z]} rotation={[0, h.rot, 0]} scale={[h.sx, h.sy * 2, h.sz]} receiveShadow />
      ))}
    </group>
  );
}

// ---------------------------------------------------------------- village (flat roofs + water tanks)

export function Village() {
  const houses = useMemo(() => {
    const r = rng(21);
    const cols = ["#f5efe3", "#e9f0f4", "#f7e3cf", "#f4ecc9", "#e6efe2", "#f2dcd6"];
    const out: { x: number; z: number; w: number; d: number; h: number; c: string; tank: boolean; rot: number }[] = [];
    for (let i = 0; i < 22; i++) {
      out.push({
        x: 38 + r() * 54,
        z: -14 - r() * 20,
        w: 4 + r() * 3,
        d: 4 + r() * 3,
        h: 3 + Math.floor(r() * 2) * 3,
        c: cols[Math.floor(r() * cols.length)],
        tank: r() < 0.7,
        rot: (Math.floor(r() * 4) * Math.PI) / 2 + (r() - 0.5) * 0.2,
      });
    }
    return out;
  }, []);
  // every house baked into two meshes: plastered shells (vertex-tinted) and dark fittings
  const geos = useMemo(() => {
    const shells: Part[] = [];
    const fittings: Part[] = [];
    const m = new THREE.Matrix4();
    const v = new THREE.Vector3();
    const q = new THREE.Quaternion();
    for (const h of houses) {
      q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), h.rot);
      m.makeRotationY(h.rot).setPosition(h.x, 0, h.z);
      const at = (x: number, y: number, z: number): [number, number, number] => {
        v.set(x, y, z).applyMatrix4(m);
        return [v.x, v.y, v.z];
      };
      shells.push({ g: GEO.box, p: at(0, h.h / 2, 0), s: [h.w, h.h, h.d], q: q.clone(), c: h.c });
      shells.push({ g: GEO.box, p: at(0, h.h + 0.17, 0), s: [h.w + 0.2, 0.35, h.d + 0.2], q: q.clone(), c: "#d2cab9" });
      fittings.push({ g: GEO.box, p: at(h.w / 2 + 0.01, 1.0, 0), s: [0.06, 1.1, 0.9], q: q.clone(), c: "#5a6b73" });
      if (h.tank) fittings.push({ g: GEO.cyl, p: at(h.w * 0.22, h.h + 0.95, h.d * 0.2), s: [1.1, 1.2, 1.1], q: q.clone(), c: "#1f2326" });
    }
    return { shells: mergeParts(shells, true), fittings: mergeParts(fittings, true) };
  }, [houses]);
  const fittingsMat = useMemo(() => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75 }), []);
  return (
    <group>
      <mesh geometry={geos.shells} material={weathered("#ffffff", 0.9, true)} castShadow receiveShadow />
      <mesh geometry={geos.fittings} material={fittingsMat} castShadow />
    </group>
  );
}

// ---------------------------------------------------------------- highway furniture

export function KmStones() {
  const ref = useRef<THREE.InstancedMesh>(null);
  const caps = useRef<THREE.InstancedMesh>(null);
  const xs = useMemo(() => {
    const out: number[] = [];
    for (let x = ROAD_X0 + 10; x < COAST_X - 6; x += 25) out.push(x);
    return out;
  }, []);
  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    xs.forEach((x, i) => {
      m.makeScale(0.5, 0.8, 0.22).setPosition(x, 0.4, -5.4);
      ref.current!.setMatrixAt(i, m);
      m.makeScale(0.5, 0.25, 0.23).setPosition(x, 0.9, -5.4);
      caps.current!.setMatrixAt(i, m);
    });
    ref.current!.instanceMatrix.needsUpdate = true;
    caps.current!.instanceMatrix.needsUpdate = true;
  }, [xs]);
  return (
    <group>
      <instancedMesh ref={ref} args={[GEO.box, mat("#f4f3ef"), xs.length]} castShadow />
      <instancedMesh ref={caps} args={[GEO.box, mat("#f2b630"), xs.length]} />
    </group>
  );
}

/**
 * 11 kV feeder along the far verge: tapered PSC concrete poles, a steel crossarm,
 * porcelain pin insulators and three sagging conductors.
 */
const PL_Z = -8.7;
const PL_H = 9;
/** Conductor attachment points relative to a pole: [dz, y]. */
const PL_PINS: [number, number][] = [
  [-0.85, 8.62],
  [0, PL_H + 0.26],
  [0.85, 8.62],
];

export function PowerLine() {
  const poles = useRef<THREE.InstancedMesh>(null);
  const arms = useRef<THREE.InstancedMesh>(null);
  const insulators = useRef<THREE.InstancedMesh>(null);
  const Z = PL_Z;
  const H = PL_H;
  const PINS = PL_PINS;
  // the feeder starts at the village transformer, clear of the hero shot, and stops short of the port
  const xs = useMemo(() => {
    const out: number[] = [];
    for (let x = 34; x < COAST_X - 20; x += 29.5) out.push(x);
    return out;
  }, []);
  const assets = useMemo(() => {
    const pole = new THREE.CylinderGeometry(0.085, 0.15, H, 4, 1);
    pole.rotateY(Math.PI / 4);
    pole.translate(0, H / 2, 0);
    const insulator = new THREE.CylinderGeometry(0.06, 0.08, 0.26, 8);
    insulator.translate(0, 0.13, 0);
    // catenary wires as line segments
    const pts: number[] = [];
    const SEG = 18;
    for (const [dz, y] of PINS) {
      for (let i = 0; i < xs.length - 1; i++) {
        const a = xs[i], b = xs[i + 1];
        const sag = 0.5;
        for (let k = 0; k < SEG; k++) {
          const t0 = k / SEG, t1 = (k + 1) / SEG;
          pts.push(a + (b - a) * t0, y - sag * 4 * t0 * (1 - t0), Z + dz);
          pts.push(a + (b - a) * t1, y - sag * 4 * t1 * (1 - t1), Z + dz);
        }
      }
    }
    const wires = new THREE.BufferGeometry();
    wires.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
    return {
      pole,
      insulator,
      wires,
      concrete: weathered("#a9a69c", 0.95),
      steel: mat("#5b6062", { rough: 0.6, metal: 0.5 }),
      porcelain: mat("#c8c0b0", { rough: 0.35 }),
      wire: new THREE.LineBasicMaterial({ color: "#2b2d2e" }),
    };
  }, [xs]);
  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    xs.forEach((x, i) => {
      // a few degrees of lean, as real poles settle
      m.makeRotationZ(Math.sin(x * 1.3) * 0.012).setPosition(x, 0, Z);
      poles.current!.setMatrixAt(i, m);
      m.makeScale(0.1, 0.1, 2.0).setPosition(x, 8.4, Z);
      arms.current!.setMatrixAt(i, m);
      PINS.forEach(([dz, y], k) => {
        m.makeTranslation(x, y - 0.26, Z + dz);
        insulators.current!.setMatrixAt(i * 3 + k, m);
      });
    });
    for (const r of [poles, arms, insulators]) {
      r.current!.instanceMatrix.needsUpdate = true;
      r.current!.computeBoundingSphere();
    }
  }, [xs]);
  return (
    <group>
      <instancedMesh ref={poles} args={[assets.pole, assets.concrete, xs.length]} castShadow receiveShadow />
      <instancedMesh ref={arms} args={[GEO.box, assets.steel, xs.length]} castShadow />
      <instancedMesh ref={insulators} args={[assets.insulator, assets.porcelain, xs.length * 3]} />
      <lineSegments geometry={assets.wires} material={assets.wire} />
    </group>
  );
}

function SignBoard({ x, z, w, h, tex, post = 3.2 }: { x: number; z: number; w: number; h: number; tex: THREE.Texture | null; post?: number }) {
  return (
    <group position={[x, 0, z]}>
      {[-w / 2 + 0.4, w / 2 - 0.4].map((dx) => (
        <Box key={dx} c="#8d9497" metal={0.4} rough={0.5} s={[0.14, post + h, 0.14]} position={[dx, (post + h) / 2, -0.12]} />
      ))}
      <mesh position={[0, post + h / 2, 0]} castShadow>
        <boxGeometry args={[w, h, 0.12]} />
        {tex ? <meshStandardMaterial attach="material-4" map={tex} roughness={0.6} /> : null}
        <meshStandardMaterial attach="material-0" color="#0f6b3b" />
        <meshStandardMaterial attach="material-1" color="#0f6b3b" />
        <meshStandardMaterial attach="material-2" color="#0f6b3b" />
        <meshStandardMaterial attach="material-3" color="#0f6b3b" />
        {!tex ? <meshStandardMaterial attach="material-4" color="#0f6b3b" /> : null}
        <meshStandardMaterial attach="material-5" color="#7d8487" />
      </mesh>
    </group>
  );
}

export function RoadSigns() {
  const [a, setA] = useState<THREE.Texture | null>(null);
  const [b, setB] = useState<THREE.Texture | null>(null);
  useEffect(() => {
    let alive = true;
    signTexture([
      { text: "HALVAD – MORBI HIGHWAY", size: 74, weight: 800 },
      { text: "Gomti Industrial Park", size: 52, weight: 600, color: "#d9f2e3" },
    ]).then((t) => alive && setA(t));
    signTexture([
      { text: "EXPORT TERMINAL", size: 84, weight: 800 },
      { text: "PORT  →", size: 76, weight: 800, color: "#ffd38a" },
    ]).then((t) => alive && setB(t));
    return () => {
      alive = false;
    };
  }, []);
  return (
    <group>
      <SignBoard x={22} z={-7.6} w={8} h={4} tex={a} />
      <SignBoard x={128} z={-7.6} w={8} h={4} tex={b} />
    </group>
  );
}

// ---------------------------------------------------------------- the Halvad packhouse

export function Packhouse() {
  const [sign, setSign] = useState<THREE.Texture | null>(null);
  useEffect(() => {
    let alive = true;
    facadeSignTexture().then((t) => alive && setSign(t));
    return () => {
      alive = false;
    };
  }, []);
  const X = -23, Z0 = -24, Z1 = -10, LEN = 28, HGT = 9;
  const cz = (Z0 + Z1) / 2;
  const depth = Z1 - Z0;
  const wall = weathered("#ece6d8", 0.9);
  const { yard, roof } = useMemo(() => {
    // trapezoidal roof sheeting, ribs running down the slope
    const ribs = corrugationNormal();
    ribs.repeat.set(46, 1);
    return {
      yard: addGroundPhoto(new THREE.MeshStandardMaterial({ color: "#b9b3a5", roughness: 0.95 }), { photo: photos.concrete, tile: 4.5 }),
      roof: new THREE.MeshStandardMaterial({ color: COL.green800, roughness: 0.5, metalness: 0.25, normalMap: ribs, normalScale: new THREE.Vector2(0.8, 0.8) }),
    };
  }, []);
  const shutter = mat("#aeb5b8", { rough: 0.5, metal: 0.4 });
  const pitch = 0.2;
  const half = depth / 2 + 0.8;
  const slope = half / Math.cos(pitch);
  return (
    <group>
      {/* yard slab */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[X, 0.015, -14]} receiveShadow>
        <planeGeometry args={[LEN + 14, 18]} />
        <primitive object={yard} attach="material" />
      </mesh>
      <Box m={wall} s={[LEN, HGT, depth]} position={[X, HGT / 2, cz]} />
      <Box c={COL.green700} rough={0.7} s={[LEN + 0.1, 1.1, depth + 0.1]} position={[X, 0.55, cz]} />
      {/* gable roof */}
      {[1, -1].map((side) => (
        <mesh
          key={side}
          geometry={GEO.box}
          material={roof}
          position={[X, HGT + Math.tan(pitch) * half * 0.5 + 0.1, cz + (side * half) / 2]}
          rotation={[side * pitch, 0, 0]}
          scale={[LEN + 1.6, 0.25, slope]}
          castShadow
          receiveShadow
        />
      ))}
      {/* gable ends */}
      {[X - LEN / 2, X + LEN / 2].map((x) => (
        // face each gable outward so its front side is the one seen from outside
        <mesh key={x} position={[x, HGT, cz]} rotation={[0, x < X ? -Math.PI / 2 : Math.PI / 2, 0]} material={wall} castShadow>
          <shapeGeometry args={[(() => { const s = new THREE.Shape(); s.moveTo(-depth / 2, 0); s.lineTo(depth / 2, 0); s.lineTo(0, Math.tan(pitch) * depth / 2); s.closePath(); return s; })()]} />
        </mesh>
      ))}
      {/* signboard (2048×384 texture → keep its 5.33:1 aspect); the key forces a fresh material once
          the texture arrives — reusing the placeholder would reset its colour to black */}
      <mesh position={[X + 2, 6.75, Z1 + 0.08]}>
        <planeGeometry args={[14.4, 2.7]} />
        <meshStandardMaterial key={sign ? "sign" : "blank"} map={sign} color="#ffffff" roughness={0.6} />
      </mesh>
      {/* loading dock, canopy, shutters */}
      <Box c="#bdb8ad" rough={1} s={[LEN - 4, 1.2, 3]} position={[X - 1, 0.6, Z1 + 1.5]} />
      <Box c={COL.green800} rough={0.6} s={[LEN - 4, 0.2, 4]} position={[X - 1, 5.2, Z1 + 2]} />
      {[-9, -1, 7].map((dx) => (
        <group key={dx}>
          <Box m={shutter} s={[5, 3.6, 0.1]} position={[X + dx, 3.0, Z1 + 0.05]} />
          {[1.6, 2.2, 2.8, 3.4, 4.0, 4.6].map((y) => (
            <Box key={y} c="#8f989c" s={[5, 0.05, 0.12]} position={[X + dx, y, Z1 + 0.06]} shadow={false} />
          ))}
        </group>
      ))}
      {/* clerestory window strip, above the signboard */}
      {Array.from({ length: 9 }, (_, i) => X - LEN / 2 + 2 + i * 3).map((x) => (
        <Box key={x} c="#5d7a86" metal={0.4} rough={0.2} s={[1.6, 0.55, 0.06]} position={[x, 8.5, Z1 + 0.03]} shadow={false} />
      ))}
      {/* goods waiting on the dock */}
      {[-12, -10.6, -9.2, 4.8, 6.2].map((dx, i) => (
        <Pallet key={dx} position={[X + dx, 1.2, Z1 + 1.6]} layers={i % 2 ? 3 : 4} />
      ))}
      <Pallet position={[X + 12.5, 0, Z1 + 5]} layers={4} />
      <Pallet position={[X + 12.5, 0, Z1 + 6.4]} layers={2} />
      {/* boundary wall */}
      <Box c="#e4dfd2" rough={1} s={[0.3, 1.6, 16]} position={[X - LEN / 2 - 6, 0.8, -15]} />
    </group>
  );
}
