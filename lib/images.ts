/**
 * Curated, verified Unsplash image IDs (all return HTTP 200).
 * Centralised so no component or data file references a broken URL.
 * Build a sized URL with `img(id, width, quality)`.
 */

const BASE = "https://images.unsplash.com/";

export function img(id: string, w = 1200, q = 80) {
  return `${BASE}${id}?auto=format&fit=crop&w=${w}&q=${q}`;
}

/** Verified photo IDs grouped by subject. */
export const IMG = {
  // Grains & cereals
  basmatiRice: "photo-1586201375761-83865001e31c",
  rice: "photo-1536304993881-ff6e9eefa2a6",
  wheat: "photo-1574323347407-f5e1ad6d020b",
  corn: "photo-1551754655-cd27e38d2076",
  millet: "photo-1586444248902-2f64eddc13df",
  // Spices
  turmeric: "photo-1615485290382-441e4d049cb5",
  redChili: "photo-1583258292688-d0213dc5a3a8",
  cumin: "photo-1596040033229-a9821ebd058d",
  coriander: "photo-1509358271058-acd22cc93898",
  spicesMarket: "photo-1532336414038-cf19250c5757",
  garlic: "photo-1540148426945-6cf22a6b2383",
  // Pulses & lentils
  chickpeas: "photo-1515543237350-b3eea1ec8082",
  redLentils: "photo-1611095973763-414019e72400",
  greenMung: "photo-1596797038530-2c107229654b",
  // Fruits & vegetables
  mango: "photo-1553279768-865429fa0078",
  pomegranate: "photo-1541344999736-83eca272f6fc",
  banana: "photo-1571771894821-ce9b6c11b08e",
  grapes: "photo-1537640538966-79f369143f8f",
  onion: "photo-1518977956812-cd3dbadaaf31",
  mixedFruit: "photo-1610832958506-aa56368176cf",
  // Oil seeds & commercial
  groundnut: "photo-1567892737950-30c4db37cd89",
  sesame: "photo-1615485500704-8e990f9900f7",
  cotton: "photo-1605000797499-95a51c5269ae",
  sugar: "photo-1581441363689-1f3c3c414635",
  // Beverages & processed
  tea: "photo-1564890369478-c89ca6d9cde9",
  coffee: "photo-1447933601403-0c6688de566e",
  processedFood: "photo-1607013251379-e6eecfffe234",
  // Logistics & facility
  containerShip: "photo-1494412574643-ff11b0a5c1c3",
  containersPort: "photo-1605745341112-85968b19335b",
  cargoLogistics: "photo-1578575437130-527eed3abbec",
  warehouse: "photo-1553413077-190dd305871c",
  // Farm & people
  farmerField: "photo-1500937386664-56d1dfef3854",
  agricultureField: "photo-1625246333195-78d9c38ad449",
  goldenField: "photo-1470119693884-47d3a1d1f180",
  greenField: "photo-1416879595882-3373a0480b5b",
} as const;

export type ImgKey = keyof typeof IMG;

export const heroCollage = [IMG.basmatiRice, IMG.turmeric, IMG.mango, IMG.containersPort];
