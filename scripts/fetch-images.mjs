import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import sharp from "sharp";

const SP =
  "C:/Users/Dell/AppData/Local/Temp/claude/c--Harikrushna-exports/d6e6d190-eb4f-424c-9488-5574c6df462a/scratchpad";
const PUB = "c:/Harikrushna-exports/public/images";

for (const d of ["products", "categories", "certificates"]) {
  mkdirSync(`${PUB}/${d}`, { recursive: true });
}

const p1 = JSON.parse(readFileSync(`${SP}/live/products_p1.json`, "utf8"));
const p2 = JSON.parse(readFileSync(`${SP}/live/products_p2.json`, "utf8"));
const cats = JSON.parse(readFileSync(`${SP}/live/categories.json`, "utf8"));
const products = [...p1, ...p2];

const CERTS = {
  apeda: "https://harikrushnaexports.com/wp-content/uploads/2021/12/0001-scaled.jpg",
  iec: "https://harikrushnaexports.com/wp-content/uploads/2021/12/certificateOfIEC-page-001.jpg",
  gst: "https://harikrushnaexports.com/wp-content/uploads/2021/12/gst-certificate-1-pdf.jpg",
  "tobacco-board": "https://harikrushnaexports.com/wp-content/uploads/2024/12/Tobacco-Board-pdf.jpg",
  fssai: "https://harikrushnaexports.com/wp-content/uploads/2024/12/FSSAI-pdf.jpg",
  msme: "https://harikrushnaexports.com/wp-content/uploads/2024/12/MSME-pdf.jpg",
  "tea-board": "https://harikrushnaexports.com/wp-content/uploads/2024/12/TEA-BOARD-pdf.jpg",
  "dun-bradstreet": "https://harikrushnaexports.com/wp-content/uploads/2024/12/Dun-Bradstreet-scaled.jpeg",
  "spice-board": "https://harikrushnaexports.com/wp-content/uploads/2024/12/rcmc-Spices-Harikrushna-Validity_16.07.2027-pdf.jpg",
};

const jobs = [];
for (const p of products) {
  const src = p.images?.[0]?.src;
  if (src) jobs.push({ src, out: `${PUB}/products/${p.slug}.webp`, kind: "product", key: p.slug });
}
for (const c of cats) {
  const src = c.image?.src;
  if (src) jobs.push({ src, out: `${PUB}/categories/${c.slug}.webp`, kind: "category", key: c.slug });
}
for (const [key, src] of Object.entries(CERTS)) {
  jobs.push({ src, out: `${PUB}/certificates/${key}.webp`, kind: "certificate", key });
}

const opts = {
  product: { width: 1000, quality: 78 },
  category: { width: 900, quality: 80 },
  certificate: { width: 1500, quality: 82 },
};

async function run(job) {
  try {
    const res = await fetch(job.src, {
      headers: { "User-Agent": "Mozilla/5.0", Referer: "https://harikrushnaexports.com/" },
    });
    if (!res.ok) return { ...job, ok: false, err: `HTTP ${res.status}` };
    const buf = Buffer.from(await res.arrayBuffer());
    const o = opts[job.kind];
    await sharp(buf)
      .rotate()
      .resize({ width: o.width, withoutEnlargement: true })
      .webp({ quality: o.quality })
      .toFile(job.out);
    return { ...job, ok: true };
  } catch (e) {
    return { ...job, ok: false, err: e.message };
  }
}

// simple concurrency pool
const CONCURRENCY = 8;
const results = [];
let idx = 0;
async function worker() {
  while (idx < jobs.length) {
    const my = jobs[idx++];
    const r = await run(my);
    results.push(r);
    if (results.length % 10 === 0) console.log(`  ...${results.length}/${jobs.length}`);
  }
}
await Promise.all(Array.from({ length: CONCURRENCY }, worker));

const ok = results.filter((r) => r.ok);
const failed = results.filter((r) => !r.ok);
const manifest = {
  products: Object.fromEntries(
    ok.filter((r) => r.kind === "product").map((r) => [r.key, `/images/products/${r.key}.webp`]),
  ),
  categories: Object.fromEntries(
    ok.filter((r) => r.kind === "category").map((r) => [r.key, `/images/categories/${r.key}.webp`]),
  ),
  certificates: Object.fromEntries(
    ok.filter((r) => r.kind === "certificate").map((r) => [r.key, `/images/certificates/${r.key}.webp`]),
  ),
  failed: failed.map((r) => ({ key: r.key, kind: r.kind, src: r.src, err: r.err })),
};
writeFileSync(`${SP}/live/image-manifest.json`, JSON.stringify(manifest, null, 2));
console.log(`DONE: ${ok.length} ok, ${failed.length} failed of ${jobs.length}`);
if (failed.length) console.log("FAILED:", failed.map((f) => `${f.kind}/${f.key} (${f.err})`).join(", "));
