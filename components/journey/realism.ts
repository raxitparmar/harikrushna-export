"use client";

import * as THREE from "three";

import { rng } from "./kit";

/*
 * Procedural building blocks for the realistic look: tileable noise, ground
 * grain, water ripples, leaf clusters and two small shader patches.
 * Everything is generated in the browser — no texture downloads.
 */

const fade = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);

/** Tileable fBm value noise in [0, 1], `size`² samples. */
export function tileNoise(size: number, base: number, octaves: number, seed: number, persistence = 0.5) {
  const out = new Float32Array(size * size);
  const r = rng(seed);
  let amp = 1;
  let total = 0;
  for (let o = 0; o < octaves; o++) {
    const cells = Math.min(size, base << o);
    const lat = new Float32Array(cells * cells);
    for (let i = 0; i < lat.length; i++) lat[i] = r();
    for (let y = 0; y < size; y++) {
      const fy = (y / size) * cells;
      const y0 = Math.floor(fy);
      const ty = fade(fy - y0);
      const y1 = (y0 + 1) % cells;
      for (let x = 0; x < size; x++) {
        const fx = (x / size) * cells;
        const x0 = Math.floor(fx);
        const tx = fade(fx - x0);
        const x1 = (x0 + 1) % cells;
        const a = lat[y0 * cells + x0];
        const b = lat[y0 * cells + x1];
        const c = lat[y1 * cells + x0];
        const d = lat[y1 * cells + x1];
        const top = a + (b - a) * tx;
        const bot = c + (d - c) * tx;
        out[y * size + x] += amp * (top + (bot - top) * ty);
      }
    }
    total += amp;
    amp *= persistence;
  }
  for (let i = 0; i < out.length; i++) out[i] /= total;
  return out;
}

function dataTexture(data: Uint8Array, size: number, srgb = false) {
  const t = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 8;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.needsUpdate = true;
  return t;
}

/** Grain for ground surfaces: R = fine grit, G = medium blotches, B = coarse patches (all ~0.5 mean). */
export function detailTexture() {
  const S = 256;
  const fine = tileNoise(S, 32, 4, 101, 0.6);
  const mid = tileNoise(S, 8, 5, 202, 0.55);
  const coarse = tileNoise(S, 3, 4, 303, 0.5);
  const d = new Uint8Array(S * S * 4);
  for (let i = 0; i < S * S; i++) {
    const stretch = (v: number, k: number) => Math.max(0, Math.min(255, (0.5 + (v - 0.5) * k) * 255));
    d[i * 4] = stretch(fine[i], 2.2);
    d[i * 4 + 1] = stretch(mid[i], 2.0);
    d[i * 4 + 2] = stretch(coarse[i], 2.0);
    d[i * 4 + 3] = 255;
  }
  return dataTexture(d, S);
}

/** Tangent-space normal map of small wind ripples (tileable). */
export function waterNormalTexture() {
  const S = 256;
  const h = tileNoise(S, 6, 5, 77, 0.52);
  const h2 = tileNoise(S, 14, 3, 78, 0.5);
  const height = new Float32Array(S * S);
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      // a few wave trains in tile-aligned directions + noise, sharpened into crests
      const u = (x / S) * Math.PI * 2;
      const v = (y / S) * Math.PI * 2;
      const waves = Math.sin(u * 3 + v * 2) * 0.35 + Math.sin(u * 5 - v * 4 + 1.3) * 0.22 + Math.sin(-u * 2 + v * 7 + 0.4) * 0.16;
      const i = y * S + x;
      height[i] = waves * 0.5 + (h[i] - 0.5) * 2.2 + (h2[i] - 0.5) * 0.9;
    }
  }
  const d = new Uint8Array(S * S * 4);
  const k = 2.6;
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const l = height[y * S + ((x - 1 + S) % S)];
      const rr = height[y * S + ((x + 1) % S)];
      const dn = height[((y - 1 + S) % S) * S + x];
      const up = height[((y + 1) % S) * S + x];
      const nx = (l - rr) * k;
      const ny = (dn - up) * k;
      const len = Math.hypot(nx, ny, 1);
      const i = (y * S + x) * 4;
      d[i] = ((nx / len) * 0.5 + 0.5) * 255;
      d[i + 1] = ((ny / len) * 0.5 + 0.5) * 255;
      d[i + 2] = ((1 / len) * 0.5 + 0.5) * 255;
      d[i + 3] = 255;
    }
  }
  return dataTexture(d, S);
}

/** A round cluster of leaves on transparent background (neutral tones — tinted per tree). */
export function leafClusterTexture() {
  const S = 256;
  const c = document.createElement("canvas");
  c.width = c.height = S;
  const g = c.getContext("2d")!;
  const r = rng(909);
  const leaves = 420;
  for (let i = 0; i < leaves; i++) {
    // denser in the middle so the cluster stays solid in the distance (mipmaps)
    const a = r() * Math.PI * 2;
    const rad = Math.pow(r(), 0.75) * S * 0.46;
    const x = S / 2 + Math.cos(a) * rad;
    const y = S / 2 + Math.sin(a) * rad;
    const len = 9 + r() * 9;
    const wid = len * (0.38 + r() * 0.16);
    const light = 52 + r() * 46 - (rad / (S * 0.46)) * 8;
    g.save();
    g.translate(x, y);
    g.rotate(r() * Math.PI * 2);
    g.fillStyle = `hsl(${78 + r() * 22}, ${14 + r() * 16}%, ${light}%)`;
    g.beginPath();
    g.ellipse(0, 0, len, wid, 0, 0, Math.PI * 2);
    g.fill();
    // midrib highlight
    g.strokeStyle = `hsla(70, 30%, ${Math.min(100, light + 18)}%, 0.5)`;
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(-len * 0.8, 0);
    g.lineTo(len * 0.8, 0);
    g.stroke();
    g.restore();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/* ------------------------------------------------------------------ shader patches */

/**
 * Multiplies the surface colour by world-space grain so large flat surfaces
 * (fields, asphalt, concrete) don't look like flat paint up close.
 */
export function addGroundDetail(
  material: THREE.MeshStandardMaterial,
  detail: THREE.Texture,
  { fine = 2.2, mid = 11, coarse = 70, strength = 1 }: { fine?: number; mid?: number; coarse?: number; strength?: number } = {},
) {
  const prev = material.onBeforeCompile;
  material.onBeforeCompile = (shader, renderer) => {
    prev.call(material, shader, renderer);
    shader.uniforms.uDetail = { value: detail };
    shader.uniforms.uDetailScale = { value: new THREE.Vector4(fine, mid, coarse, strength) };
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec2 vDetailXZ;")
      .replace("#include <fog_vertex>", "#include <fog_vertex>\nvDetailXZ = (modelMatrix * vec4(transformed, 1.0)).xz;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec2 vDetailXZ;\nuniform sampler2D uDetail;\nuniform vec4 uDetailScale;")
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
        {
          float dFine = texture2D(uDetail, vDetailXZ / uDetailScale.x).r;
          float dMid = texture2D(uDetail, vDetailXZ / uDetailScale.y).g;
          float dCoarse = texture2D(uDetail, vDetailXZ / uDetailScale.z).b;
          float k = uDetailScale.w;
          diffuseColor.rgb *= mix(1.0, mix(0.82, 1.14, dFine), k)
                            * mix(1.0, mix(0.86, 1.1, dMid), k)
                            * mix(1.0, mix(0.84, 1.12, dCoarse), k);
        }`,
      );
  };
  material.customProgramCacheKey = () => "ground-detail";
  material.needsUpdate = true;
  return material;
}

/**
 * Leaf-card billboards: each quad of the geometry shares one centre position and
 * expands in view space, so tree crowns read as soft, leafy volumes from any angle.
 * Geometry attributes: `corner` (vec2 ±0.5) and `card` (size, rotation).
 */
export function billboardPatch(shader: THREE.WebGLProgramParametersWithUniforms) {
  shader.vertexShader = shader.vertexShader
    .replace("#include <common>", "#include <common>\nattribute vec2 corner;\nattribute vec2 card;")
    .replace(
      "#include <project_vertex>",
      `vec4 mvPosition = vec4( transformed, 1.0 );
      float cardScale = 1.0;
      #ifdef USE_INSTANCING
        mvPosition = instanceMatrix * mvPosition;
        cardScale = length( instanceMatrix[0].xyz );
      #endif
      mvPosition = modelViewMatrix * mvPosition;
      float cRot = card.y;
      vec2 cOff = mat2( cos(cRot), sin(cRot), -sin(cRot), cos(cRot) ) * corner * card.x * cardScale;
      mvPosition.xy += cOff;
      gl_Position = projectionMatrix * mvPosition;`,
    );
}

/** Crown made of leaf cards scattered through a unit sphere (diameter 1). */
export function leafCrownGeometry(cards: number, seed: number, sizeScale = 1) {
  const r = rng(seed);
  const pos: number[] = [];
  const nrm: number[] = [];
  const col: number[] = [];
  const uv: number[] = [];
  const corner: number[] = [];
  const card: number[] = [];
  const idx: number[] = [];
  const corners = [
    [-0.5, -0.5],
    [0.5, -0.5],
    [0.5, 0.5],
    [-0.5, 0.5],
  ];
  for (let i = 0; i < cards; i++) {
    // direction biased slightly upward, radius biased to the outer shell
    let dx = r() * 2 - 1;
    let dy = r() * 2 - 1;
    let dz = r() * 2 - 1;
    const dl = Math.hypot(dx, dy, dz) || 1;
    dx /= dl;
    dy /= dl;
    dz /= dl;
    const rad = 0.5 * (0.45 + 0.55 * Math.pow(r(), 0.5));
    const cx = dx * rad;
    const cy = dy * rad * 0.92 + 0.02;
    const cz = dz * rad;
    // soft "sphere" normals light the crown as one volume
    const nl = Math.hypot(cx, cy * 1.2, cz) || 1;
    const nx = cx / nl;
    const ny = (cy * 1.2) / nl;
    const nz = cz / nl;
    // fake ambient occlusion: darker low down and deep inside the crown
    const ao = Math.min(1, (0.42 + 0.58 * THREE.MathUtils.smoothstep(cy, -0.5, 0.45)) * (0.55 + 0.45 * (rad / 0.5)));
    const size = (0.34 + r() * 0.16) * sizeScale;
    const rot = r() * Math.PI * 2;
    const flip = r() < 0.5;
    const base = pos.length / 3;
    for (const [ux, uy] of corners) {
      pos.push(cx, cy, cz);
      nrm.push(nx, ny, nz);
      col.push(ao, ao, ao);
      uv.push(flip ? 0.5 - ux : ux + 0.5, uy + 0.5);
      corner.push(ux, uy);
      card.push(size, rot);
    }
    idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(nrm, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute("corner", new THREE.Float32BufferAttribute(corner, 2));
  g.setAttribute("card", new THREE.Float32BufferAttribute(card, 2));
  g.setIndex(idx);
  // cards extend past their centres — pad the bounds so culling never clips them
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, 0), 0.9);
  return g;
}

/** Leaf material + matching shadow-depth material for a leaf-card crown. */
export function leafMaterials(map: THREE.Texture) {
  const leaf = new THREE.MeshStandardMaterial({
    map,
    alphaTest: 0.42,
    vertexColors: true,
    roughness: 0.82,
    metalness: 0,
    side: THREE.DoubleSide,
  });
  leaf.shadowSide = THREE.DoubleSide;
  leaf.onBeforeCompile = billboardPatch;
  leaf.customProgramCacheKey = () => "leaf-cards";
  const depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map, alphaTest: 0.42 });
  depth.onBeforeCompile = billboardPatch;
  depth.customProgramCacheKey = () => "leaf-cards-depth";
  return { leaf, depth };
}

/** Greyscale grime for shipping containers (tinted per instance): rails, rust streaks, dusty base. */
export function containerGrimeTexture() {
  const W = 512;
  const H = 128;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d")!;
  const r = rng(515);
  g.fillStyle = "#ebebeb";
  g.fillRect(0, 0, W, H);
  // top and bottom side rails
  g.fillStyle = "rgba(0,0,0,0.28)";
  g.fillRect(0, 0, W, 7);
  g.fillRect(0, H - 9, W, 9);
  // rust / rain streaks from the roof rail
  for (let i = 0; i < 70; i++) {
    const x = r() * W;
    const len = H * (0.15 + r() * 0.6);
    const grad = g.createLinearGradient(0, 6, 0, 6 + len);
    const rust = r() < 0.5;
    grad.addColorStop(0, rust ? `rgba(120,60,25,${0.18 + r() * 0.2})` : `rgba(30,30,30,${0.1 + r() * 0.14})`);
    grad.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = grad;
    g.fillRect(x, 6, 1 + r() * 3, len);
  }
  // dents / repaint patches
  for (let i = 0; i < 8; i++) {
    g.fillStyle = r() < 0.5 ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)";
    g.fillRect(r() * W, 12 + r() * (H - 40), 20 + r() * 60, 10 + r() * 30);
  }
  const dust = g.createLinearGradient(0, H * 0.65, 0, H);
  dust.addColorStop(0, "rgba(140,110,70,0)");
  dust.addColorStop(1, "rgba(140,110,70,0.3)");
  g.fillStyle = dust;
  g.fillRect(0, H * 0.65, W, H * 0.35);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

let sharedDetail: THREE.Texture | null = null;
/** One detail texture shared by every weathered surface. */
export function sharedDetailTexture() {
  if (!sharedDetail) sharedDetail = detailTexture();
  return sharedDetail;
}

const weatheredCache = new Map<string, THREE.MeshStandardMaterial>();

/**
 * Plaster / concrete with world-space grain, faint vertical rain streaks and a
 * dusty splash band near the ground (walls pick their projection from the normal).
 */
export function weathered(color: string, rough = 0.9, vertexColors = false) {
  const key = `${color}|${rough}|${vertexColors}`;
  let m = weatheredCache.get(key);
  if (m) return m;
  m = new THREE.MeshStandardMaterial({ color, roughness: rough, vertexColors });
  const detail = sharedDetailTexture();
  m.onBeforeCompile = (shader) => {
    shader.uniforms.uDetail = { value: detail };
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vWallPos;\nvarying vec3 vWallN;")
      .replace(
        "#include <fog_vertex>",
        `#include <fog_vertex>
        vWallPos = (modelMatrix * vec4(transformed, 1.0)).xyz;
        vWallN = normalize(mat3(modelMatrix) * objectNormal);`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vWallPos;\nvarying vec3 vWallN;\nuniform sampler2D uDetail;")
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
        {
          vec3 an = abs(vWallN);
          vec2 wuv = an.x > an.z ? vWallPos.zy : vWallPos.xy;
          if (an.y > 0.7) wuv = vWallPos.xz;
          float g1 = texture2D(uDetail, wuv / 1.3).r;
          float g2 = texture2D(uDetail, vec2(wuv.x / 2.5, wuv.y / 16.0)).g;
          float g3 = texture2D(uDetail, wuv / 9.0).b;
          diffuseColor.rgb *= mix(0.88, 1.07, g1) * mix(0.86, 1.05, g2) * mix(0.9, 1.06, g3);
          float splash = smoothstep(1.6, 0.0, vWallPos.y) * (1.0 - an.y);
          diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.8, 0.73, 0.62), splash * 0.55);
        }`,
      );
  };
  m.customProgramCacheKey = () => "weathered";
  weatheredCache.set(key, m);
  return m;
}

/**
 * Painted steel plating that moves with its object (ship hull): long vertical
 * run-off streaks, a dirty waterline band and rust weeping below the deck edge.
 * Uses object-space position so the grime stays put while the ship sails.
 */
export function hullGrime(color: string, rough = 0.55, metal = 0.2, deckY = 4.7, waterY = 1.2) {
  const key = `hull|${color}|${rough}|${metal}|${deckY}|${waterY}`;
  let m = weatheredCache.get(key);
  if (m) return m;
  m = new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal });
  const detail = sharedDetailTexture();
  m.onBeforeCompile = (shader) => {
    shader.uniforms.uDetail = { value: detail };
    shader.uniforms.uDeckY = { value: deckY };
    shader.uniforms.uWaterY = { value: waterY };
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vHullPos;\nvarying vec3 vHullN;")
      .replace(
        "#include <fog_vertex>",
        `#include <fog_vertex>
        vHullPos = transformed;
        vHullN = objectNormal;`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        "#include <common>\nvarying vec3 vHullPos;\nvarying vec3 vHullN;\nuniform sampler2D uDetail;\nuniform float uDeckY;\nuniform float uWaterY;",
      )
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
        {
          vec3 an = abs(vHullN);
          float u = an.x > an.z ? vHullPos.z : vHullPos.x;
          float y = vHullPos.y;
          float fine = texture2D(uDetail, vec2(u, y) / 1.1).r;
          float runs = texture2D(uDetail, vec2(u / 1.6, y / 22.0)).g;
          float blot = texture2D(uDetail, vec2(u, y) / 7.0).b;
          diffuseColor.rgb *= mix(0.9, 1.05, fine) * mix(0.8, 1.06, runs) * mix(0.9, 1.05, blot);
          // rust weeping down from the deck edge and scuppers
          float weep = smoothstep(uDeckY - 2.6, uDeckY - 0.1, y) * smoothstep(0.62, 0.8, runs);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.32, 0.17, 0.09), weep * 0.45);
          // scum line just above the water
          float scum = smoothstep(uWaterY + 1.2, uWaterY, y);
          diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.72, 0.74, 0.66), scum * 0.6);
        }`,
      );
  };
  m.customProgramCacheKey = () => "hullgrime";
  weatheredCache.set(key, m);
  return m;
}

/** Soft rounded-rectangle shadow (alpha) to ground vehicles and stacks on the road. */
export function contactShadowTexture() {
  const W = 256;
  const H = 96;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d")!;
  const img = g.createImageData(W, H);
  const pad = 22;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const dx = Math.max(pad - x, 0, x - (W - 1 - pad));
      const dy = Math.max(pad - y, 0, y - (H - 1 - pad));
      const d = Math.hypot(dx, dy) / pad;
      const a = Math.pow(1 - THREE.MathUtils.smoothstep(d, 0, 1), 1.6);
      const i = (y * W + x) * 4;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = 0;
      img.data[i + 3] = a * 255;
    }
  }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  return t;
}

/** Material for contact-shadow decals (no depth write, offset above the surface). */
export function contactShadowMaterial(opacity = 0.6) {
  return new THREE.MeshBasicMaterial({
    map: contactShadowTexture(),
    color: "#000000",
    transparent: true,
    opacity,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
}

/** Tyre rubber: tread blocks across the crown, slightly lighter sidewalls (lathe UVs: u around, v across). */
export function tyreTexture() {
  const W = 512;
  const H = 64;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d")!;
  g.fillStyle = "#2c2e30";
  g.fillRect(0, 0, W, H);
  // crown (tread) band in the middle of the profile
  g.fillStyle = "#1d1e1f";
  g.fillRect(0, H * 0.3, W, H * 0.4);
  g.fillStyle = "#111213";
  for (let x = 0; x < W; x += 9) {
    g.fillRect(x, H * 0.3, 3, H * 0.17);
    g.fillRect(x + 4, H * 0.53, 3, H * 0.17);
  }
  g.fillRect(0, H * 0.49, W, 2);
  // sidewall ring line
  g.fillStyle = "rgba(255,255,255,0.05)";
  g.fillRect(0, H * 0.12, W, 3);
  g.fillRect(0, H * 0.86, W, 3);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = THREE.RepeatWrapping;
  t.anisotropy = 4;
  return t;
}
