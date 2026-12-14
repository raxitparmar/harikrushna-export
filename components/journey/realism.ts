"use client";

import * as THREE from "three";

import { rng } from "./kit";
import { photos } from "./photos";

/** Seconds the sea has been moving, shared by the water and the foam riding on it. */
export const SEA_TIME = { value: 0 };

/** Long ocean swell: height and slope at a world position. */
export const SWELL_GLSL = /* glsl */ `
  uniform float uTime;
  float waveH(vec2 p, out vec2 grad) {
    float h = 0.0; grad = vec2(0.0);
    vec4 W[3];
    W[0] = vec4(0.82, 0.57, 0.095, 0.32); // dir.x, dir.y, k, amp
    W[1] = vec4(-0.45, 0.89, 0.16, 0.16);
    W[2] = vec4(0.3, -0.95, 0.055, 0.22);
    for (int i = 0; i < 3; i++) {
      vec2 d = normalize(W[i].xy);
      float k = W[i].z; float a = W[i].w;
      float ph = dot(d, p) * k + uTime * sqrt(9.8 * k);
      h += a * sin(ph);
      grad += a * k * cos(ph) * d;
    }
    return h;
  }`;

/**
 * Sea foam on a mesh that lies on the water, riding the swell. `cover` is GLSL returning how much
 * of the surface is foam (0..1) at `vUv`; noise breaks it up into lace.
 */
export function foamMaterial(cover: string) {
  const uniforms = { uTime: SEA_TIME, uNoise: { value: sharedDetailTexture() }, uStrength: { value: 0 }, uTint: { value: new THREE.Color("#ffffff") } };
  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec2 vAt;
      ${SWELL_GLSL}
      void main() {
        vUv = uv;
        vAt = position.xz;
        vec4 world = modelMatrix * vec4( position, 1.0 );
        vec2 slope;
        world.y += waveH( world.xz, slope );
        gl_Position = projectionMatrix * viewMatrix * world;
      }`,
    fragmentShader: /* glsl */ `
      varying vec2 vUv;
      varying vec2 vAt;
      uniform float uTime;
      uniform sampler2D uNoise;
      uniform float uStrength;
      uniform vec3 uTint;
      float cover() { ${cover} }
      void main() {
        // the water slides aft past the hull
        vec2 flow = vAt + vec2( uTime * 3.2, 0.0 );
        float lace = texture2D( uNoise, flow / 5.2 ).g * 0.5 + texture2D( uNoise, flow / 1.7 + 0.4 ).r * 0.3 + texture2D( uNoise, vAt / 23.0 + uTime * 0.012 ).b * 0.2;
        float c = clamp( cover(), 0.0, 1.0 ) * uStrength;
        float foam = smoothstep( 0.86 - c * 0.62, 1.04 - c * 0.5, lace + c * 0.12 );
        gl_FragColor = vec4( uTint * mix( 0.82, 1.0, lace ), foam * min( 1.0, c * 2.2 ) * 0.9 );
      }`,
    transparent: true,
    depthWrite: false,
    toneMapped: false,
  });
  return { material, uniforms };
}

/** Seconds of breeze, shared by every leaf and blade of grass (advanced by `Breeze`). */
export const WIND = { value: 0 };

/*
 * Building blocks for the realistic look: tileable noise, water ripples, foliage
 * and the shader patches that lay photographed surfaces (see photos.ts) over the
 * scene's own colours.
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

/* ------------------------------------------------------------------ shader patches */

/** Soil and leaves scatter light; without this they turn pale and glossy when seen at a low angle. */
const MATTE_GLSL = "#include <lights_physical_fragment>\nmaterial.specularF90 = 0.25;";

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
      .replace("#include <lights_physical_fragment>", MATTE_GLSL)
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

type GroundPhoto = {
  /** Packed photo (see photos.ts). */
  photo: THREE.Texture;
  /** Metres covered by one repeat of the photo. */
  tile: number;
  /** How strongly its bumps catch the light, and its grain shows in the colour (0..1+). */
  bump?: number;
  grain?: number;
  /** Lays photographed grass over the greener parts of the surface colour. */
  grass?: boolean;
  /** Ragged outer edge: fades into what lies beneath between these distances from the road's centre line. */
  fade?: [number, number];
  /** Road only: sand blown over the edge of the asphalt, from this distance outwards. */
  sand?: number;
};

/**
 * Lays a photographed surface over a horizontal plane, in world space. The plane keeps its own
 * colour map; the photo adds the grain and the relief that low sunlight picks out.
 */
export function addGroundPhoto(
  material: THREE.MeshStandardMaterial,
  { photo, tile, bump = 1, grain = 1, grass = false, fade, sand }: GroundPhoto,
) {
  if (fade) {
    material.transparent = true;
    material.depthWrite = false;
  }
  const noise = sharedDetailTexture();
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uNoise = { value: noise };
    shader.uniforms.uPhoto = { value: photo };
    shader.uniforms.uPhotoK = { value: new THREE.Vector3(1 / tile, bump, grain) };
    if (grass) shader.uniforms.uGrass = { value: photos.grass };
    if (sand) shader.uniforms.uSandPhoto = { value: photos.verge };
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec2 vXZ;")
      .replace("#include <fog_vertex>", "#include <fog_vertex>\nvXZ = (modelMatrix * vec4(transformed, 1.0)).xz;");
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
        varying vec2 vXZ;
        uniform sampler2D uNoise;
        uniform sampler2D uPhoto;
        uniform vec3 uPhotoK;
        ${grass ? "uniform sampler2D uGrass;" : ""}
        ${sand ? "uniform sampler2D uSandPhoto;" : ""}`,
      )
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
        vec3 nearPhoto = texture2D( uPhoto, vXZ * uPhotoK.x ).rgb;
        {
          // the same photo again, turned and larger, so its repeat never shows
          vec3 farPhoto = texture2D( uPhoto, mat2( 0.8, -0.6, 0.6, 0.8 ) * vXZ * uPhotoK.x * 0.31 + 0.37 ).rgb;
          vec3 patches = texture2D( uNoise, vXZ / 61.0 ).rgb;
          float grain = mix( nearPhoto.b, farPhoto.b, 0.3 + 0.3 * patches.g ) * 2.0;
          vec3 surface = vec3( mix( 1.0, grain, uPhotoK.z ) );
          ${
            grass
              ? `float green = smoothstep( -0.02, 0.035, diffuseColor.g - diffuseColor.r * 1.04 );
          vec3 blades = mix( texture2D( uGrass, vXZ / 2.3 ).rgb, texture2D( uGrass, mat2( 0.6, -0.8, 0.8, 0.6 ) * vXZ / 7.1 ).rgb, 0.4 );
          surface = mix( surface, blades / vec3( 0.315, 0.227, 0.100 ) * vec3( 0.80, 0.95, 0.72 ), green );
          nearPhoto.rg = mix( nearPhoto.rg, vec2( 0.5 ), green * 0.6 );`
              : ""
          }
          diffuseColor.rgb *= surface * mix( 0.86, 1.12, patches.b );
          ${fade ? `diffuseColor.a *= 1.0 - smoothstep( ${fade[0].toFixed(2)}, ${fade[1].toFixed(2)}, abs( vXZ.y ) + ( texture2D( uNoise, vXZ / 4.3 ).g - 0.5 ) * 1.5 );` : ""}
          ${
            sand
              ? `float drift = smoothstep( ${sand.toFixed(2)}, ${(sand + 0.75).toFixed(2)}, abs( vXZ.y ) + ( texture2D( uNoise, vXZ / vec2( 9.0, 3.1 ) ).g - 0.5 ) * 1.1 ) * step( vXZ.x, 146.0 );
          diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.40, 0.315, 0.20 ) * texture2D( uSandPhoto, vXZ / 2.1 ).b * 2.0, drift );`
              : ""
          }
        }`,
      )
      .replace("#include <lights_physical_fragment>", MATTE_GLSL)
      .replace(
        "#include <normal_fragment_maps>",
        `#include <normal_fragment_maps>
        {
          vec2 tilt = ( nearPhoto.rg * 2.0 - 1.0 ) * uPhotoK.y;
          normal = normalize( mat3( viewMatrix ) * normalize( vec3( tilt.x, 1.0, tilt.y ) ) );
        }`,
      );
  };
  material.customProgramCacheKey = () => `ground-photo|${grass}|${fade}|${sand}`;
  return material;
}

/**
 * Leaf-card billboards: each quad of the geometry shares one centre position and
 * expands in view space, so tree crowns read as soft, leafy volumes from any angle.
 * Geometry attributes: `corner` (vec2 ±0.5) and `card` (size, rotation).
 */
export function billboardPatch(shader: THREE.WebGLProgramParametersWithUniforms) {
  shader.uniforms.uWind = WIND;
  shader.vertexShader = shader.vertexShader
    .replace("#include <common>", "#include <common>\nattribute vec2 corner;\nattribute vec2 card;\nuniform float uWind;")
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
      // each sprig stirs on its own, and the whole crown leans with the gusts
      float gust = uWind * 1.1 + mvPosition.x * 0.09 + mvPosition.z * 0.05;
      mvPosition.xyz += vec3( sin( gust ) * 0.03 + sin( uWind * 2.9 + cRot * 5.0 ) * 0.02, sin( uWind * 2.3 + cRot * 9.0 ) * 0.014, 0.0 ) * cardScale * 0.35;
      mvPosition.xy += cOff;
      gl_Position = projectionMatrix * mvPosition;`,
    );
}

type CrownOptions = {
  /** Card size multiplier. */
  size?: number;
  /** Several overlapping lobes (a tree) instead of a single dome (a low plant). */
  lobed?: boolean;
  /** 0 = lit like a sphere, 1 = lit like the ground: low plants shade each other less. */
  upward?: number;
};

/** Crown made of leaf cards scattered over overlapping lobes inside a unit sphere (diameter 1). */
export function leafCrownGeometry(cards: number, seed: number, { size: sizeScale = 1, lobed = false, upward = 0.25 }: CrownOptions = {}) {
  const r = rng(seed);
  // fixed lobes, so the cheaper shadow stand-in has the same outline as the crown it stands in for
  const lobes: [number, number, number, number][] = lobed
    ? [
        [0, 0.12, 0, 0.36],
        [0.25, -0.02, 0.1, 0.25],
        [-0.2, 0.02, 0.2, 0.26],
        [-0.22, -0.06, -0.16, 0.25],
        [0.1, 0.03, -0.27, 0.23],
        [0.06, 0.26, 0.06, 0.24],
      ]
    : [[0, 0.02, 0, 0.5]];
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
  const n = new THREE.Vector3();
  for (let i = 0; i < cards; i++) {
    const [lx, ly, lz, lr] = lobes[i % lobes.length];
    n.set(r() * 2 - 1, r() * 2 - 1, r() * 2 - 1).normalize();
    // biased to the outer shell of the lobe
    const depth = 0.45 + 0.55 * Math.pow(r(), 0.5);
    const cx = lx + n.x * lr * depth;
    const cy = ly + n.y * lr * depth * 0.92;
    const cz = lz + n.z * lr * depth;
    // soft volume normals: part lobe, part whole crown, part sky
    n.multiplyScalar(lobed ? 0.5 : 0).add(new THREE.Vector3(cx, cy * 1.2, cz).normalize());
    n.normalize().lerp(new THREE.Vector3(0, 1, 0), upward).normalize();
    // fake ambient occlusion: darker low down and deep inside the crown
    const ao = (0.62 + 0.38 * THREE.MathUtils.smoothstep(cy, -0.45, 0.4)) * (0.72 + 0.28 * depth);
    const size = (0.3 + r() * 0.14) * sizeScale;
    const rot = r() * Math.PI * 2;
    const flip = r() < 0.5;
    const base = pos.length / 3;
    for (const [ux, uy] of corners) {
      pos.push(cx, cy, cz);
      nrm.push(n.x, n.y, n.z);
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

/**
 * Smooth cut-out edges through the canvas antialiasing. The edge alpha may only decide how much of a
 * pixel is covered: three's canvas always has an alpha channel, so writing it there would let the
 * page behind shine through as a pale outline.
 */
export const CUTOUT: THREE.MaterialParameters = {
  alphaToCoverage: true,
  blending: THREE.CustomBlending,
  blendSrc: THREE.OneFactor,
  blendDst: THREE.ZeroFactor,
  blendSrcAlpha: THREE.ZeroFactor,
  blendDstAlpha: THREE.OneFactor,
};

/** Leaf material + matching shadow-depth material for a leaf-card crown. */
export function leafMaterials(map: THREE.Texture) {
  const leaf = new THREE.MeshStandardMaterial({
    map,
    alphaTest: 0.42,
    ...CUTOUT,
    vertexColors: true,
    roughness: 0.82,
    metalness: 0,
    side: THREE.DoubleSide,
  });
  leaf.shadowSide = THREE.DoubleSide;
  leaf.onBeforeCompile = (shader) => {
    billboardPatch(shader);
    // sunlight filtering through the leaves keeps the shaded side green instead of black
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vec3( 0.20, 0.23, 0.08 );")
      .replace("#include <lights_physical_fragment>", MATTE_GLSL);
  };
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
export function weathered(color: string, rough = 0.9, vertexColors = false, steel = false) {
  const key = `${color}|${rough}|${vertexColors}|${steel}`;
  let m = weatheredCache.get(key);
  if (m) return m;
  m = new THREE.MeshStandardMaterial({ color, roughness: rough, vertexColors });
  const detail = sharedDetailTexture();
  const plaster = photos.concrete;
  m.onBeforeCompile = (shader) => {
    shader.uniforms.uDetail = { value: detail };
    shader.uniforms.uPlaster = { value: plaster };
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vWallPos;\nvarying vec3 vWallN;")
      .replace(
        "#include <fog_vertex>",
        `#include <fog_vertex>
        vWallPos = (modelMatrix * vec4(transformed, 1.0)).xyz;
        vWallN = normalize(mat3(modelMatrix) * objectNormal);`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vWallPos;\nvarying vec3 vWallN;\nuniform sampler2D uDetail;\nuniform sampler2D uPlaster;")
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
        {
          vec3 an = abs(vWallN);
          vec2 wuv = an.x > an.z ? vWallPos.zy : vWallPos.xy;
          if (an.y > 0.7) wuv = vWallPos.xz;
          float g1 = texture2D(uPlaster, wuv / 3.4).b;
          float g2 = texture2D(uDetail, vec2(wuv.x / 2.5, wuv.y / 16.0)).g;
          float g3 = texture2D(uDetail, wuv / 9.0).b;
          diffuseColor.rgb *= ${steel ? "mix(0.9, 1.08, g1) * mix(0.94, 1.02, g2) * mix(0.8, 1.08, g3)" : "mix(0.72, 1.22, g1) * mix(0.82, 1.06, g2) * mix(0.86, 1.06, g3)"};
          ${
            steel
              ? `// paint chipped through to rust
          float chip = texture2D(uDetail, wuv / 0.9).r * 0.5 + texture2D(uDetail, wuv / 0.34 + 0.3).g * 0.5;
          float worn = mix(0.86, 0.72, smoothstep(0.55, 0.8, texture2D(uDetail, wuv / 9.0).b));
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.2, 0.09, 0.045), smoothstep(worn, worn + 0.1, chip) * 0.55);`
              : ""
          }
          float splash = smoothstep(1.6, 0.0, vWallPos.y) * (1.0 - an.y);
          diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.8, 0.73, 0.62), splash * 0.55);
        }`,
      );
  };
  m.customProgramCacheKey = () => `weathered|${steel}`;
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

/** The rig's position along the road, so dust stays put on the paintwork while it drives. */
export const RIG_X = { value: 0 };

/** Highway dust on vehicle paint: thickest low down, dulling the gloss where it settles. */
export function roadDust(material: THREE.MeshPhysicalMaterial) {
  const m = material.clone();
  const detail = sharedDetailTexture();
  m.onBeforeCompile = (shader) => {
    shader.uniforms.uDetail = { value: detail };
    shader.uniforms.uRigX = RIG_X;
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vRigPos;\nuniform float uRigX;")
      .replace("#include <fog_vertex>", "#include <fog_vertex>\nvRigPos = (modelMatrix * vec4(transformed, 1.0)).xyz - vec3(uRigX, 0.0, 0.0);");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vRigPos;\nuniform sampler2D uDetail;")
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
        float dust;
        {
          vec2 at = vec2(vRigPos.x + vRigPos.z, vRigPos.y);
          float film = texture2D(uDetail, at / vec2(3.4, 2.2)).g;
          float runs = texture2D(uDetail, at / vec2(0.7, 6.0)).g;
          dust = clamp(smoothstep(2.6, 0.7, vRigPos.y) * 0.75 + 0.12, 0.0, 1.0) * mix(0.35, 1.0, film) * mix(0.65, 1.1, runs);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.36, 0.28, 0.19), dust * 0.62);
        }`,
      )
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.85, dust);")
      .replace("#include <lights_physical_fragment>", "#include <lights_physical_fragment>\nmaterial.clearcoat *= 1.0 - 0.85 * dust;");
  };
  m.customProgramCacheKey = () => "road-dust";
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
