"use client";

import * as THREE from "three";

/*
 * Photographic textures for the journey, baked small from CC0 scans (free for commercial use, no
 * credit required):
 *   skies   Poly Haven  kloofendal_48d_partly_cloudy_puresky, kloppenheim_06_puresky
 *   ground  Poly Haven  asphalt_04, gravelly_sand, brown_mud_dry, concrete_floor_02, leafy_grass
 *   plants  ambientCG   LeafSet001/002/003/022/024, Foliage001/002/003/006
 *
 * "Packed" ground photos hold the surface normal in red/green and the brightness relative to the
 * photo's average (0.5 = average) in blue, so the scene keeps control of the colour.
 */

const BASE = "/images/journey/photo/";

const FILES = {
  skyDay: "sky-day",
  skyDusk: "sky-dusk",
  asphalt: "asphalt",
  verge: "verge",
  soil: "soil",
  concrete: "concrete",
  grass: "grass",
  leaves: "leaves",
  crop: "crop",
  tufts: "tufts",
} as const;

type PhotoName = keyof typeof FILES;

/** Elevation range covered by the sky panoramas, and the column (0..1) their sun sits in. */
export const SKY_PHOTO = { low: -1, high: 50, sunU: 0.6086 };

async function load(name: PhotoName): Promise<THREE.Texture> {
  const res = await fetch(`${BASE}${FILES[name]}.webp`);
  if (!res.ok) throw new Error(`${name}: ${res.status}`);
  // decoded off the main thread, so a large sky never holds up the page
  const image = await createImageBitmap(await res.blob(), { premultiplyAlpha: "none", colorSpaceConversion: "none" });
  const t = new THREE.Texture(image);
  t.flipY = false; // bitmaps can't be flipped on upload: v runs down the image
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  if (name === "grass" || name === "leaves" || name === "crop" || name === "tufts") t.colorSpace = THREE.SRGBColorSpace;
  if (name === "leaves" || name === "crop" || name === "tufts") t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  if (name === "skyDay" || name === "skyDusk") {
    // always magnified; mipmaps would draw a seam where the panorama wraps round
    t.generateMipmaps = false;
    t.minFilter = THREE.LinearFilter;
    t.anisotropy = 1;
    t.wrapT = THREE.ClampToEdgeWrapping;
  }
  t.needsUpdate = true;
  return t;
}

/** Filled by `loadPhotos`; the scene is only mounted after that. */
export const photos = {} as Record<PhotoName, THREE.Texture>;

let pending: Promise<void> | null = null;

/** Fetches every photo once. A failed attempt can be retried by calling this again. */
export function loadPhotos() {
  pending ??= Promise.all(
    (Object.keys(FILES) as PhotoName[]).map(async (name) => {
      photos[name] ??= await load(name);
    }),
  ).then(
    () => undefined,
    (error) => {
      pending = null;
      throw error;
    },
  );
  return pending;
}
