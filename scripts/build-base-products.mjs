import { readFileSync, writeFileSync } from "node:fs";

const SP =
  "C:/Users/Dell/AppData/Local/Temp/claude/c--Harikrushna-exports/d6e6d190-eb4f-424c-9488-5574c6df462a/scratchpad";
const p1 = JSON.parse(readFileSync(`${SP}/live/products_p1.json`, "utf8"));
const p2 = JSON.parse(readFileSync(`${SP}/live/products_p2.json`, "utf8"));
const manifest = JSON.parse(readFileSync(`${SP}/live/image-manifest.json`, "utf8"));
const products = [...p1, ...p2];

function decode(s = "") {
  return s
    .replace(/&#8211;/g, "-")
    .replace(/&#8217;/g, "'")
    .replace(/&#8220;|&#8221;/g, '"')
    .replace(/&#8216;/g, "'")
    .replace(/&#038;|&amp;/g, "&")
    .replace(/&nbsp;| /g, " ")
    .replace(/&rsquo;/g, "'")
    .replace(/&ldquo;|&rdquo;/g, '"');
}
function stripHtml(s = "") {
  return decode(s)
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

// Canonical category display names + slugs
const CAT_MAP = {
  "fmcg-groceries": "FMCG & Groceries",
  "fresh-fruit": "Fresh Fruit",
  "fresh-mango": "Fresh Mango",
  "fresh-vegetable": "Fresh Vegetable",
  "grain-flour": "Grain & Flour",
  "indian-spices": "Indian Spices",
  "oil-seeds": "Oil Seeds",
  "pujapo-temple-item": "Pujapo (Temple Items)",
  "pulses": "Pulses",
  "rice": "Rice",
};

const base = products.map((p) => {
  const catSlug = p.categories?.[0]?.slug || "fmcg-groceries";
  const category = CAT_MAP[catSlug] || decode(p.categories?.[0]?.name || "Products");
  const short = stripHtml(p.short_description);
  const full = stripHtml(p.description);
  return {
    id: p.slug,
    slug: p.slug,
    name: decode(p.name),
    category,
    categorySlug: catSlug,
    siteShort: short.slice(0, 400),
    siteDescription: full.slice(0, 900),
    image: manifest.products[p.slug] || null,
  };
});

// group by category
const byCat = {};
for (const b of base) (byCat[b.category] ||= []).push(b);

writeFileSync(`${SP}/live/base-products.json`, JSON.stringify(base, null, 2));
console.log("total base products:", base.length);
console.log("missing image:", base.filter((b) => !b.image).length);
console.log("\ncategory distribution:");
Object.entries(byCat).forEach(([c, arr]) => console.log(`  ${arr.length}\t${c}`));
console.log("\nsample names per category:");
Object.entries(byCat).forEach(([c, arr]) =>
  console.log(`  ${c}: ${arr.slice(0, 4).map((x) => x.name).join(", ")}`),
);
console.log("\nsample with no/short site text:");
base.filter((b) => !b.siteShort).slice(0, 8).forEach((b) => console.log(`  ${b.slug} (${b.category})`));
