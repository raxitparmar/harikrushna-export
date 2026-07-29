import { readFileSync, writeFileSync } from "node:fs";

const SP =
  "C:/Users/Dell/AppData/Local/Temp/claude/c--Harikrushna-exports/d6e6d190-eb4f-424c-9488-5574c6df462a/scratchpad";
const OUT =
  "C:/Users/Dell/AppData/Local/Temp/claude/c--Harikrushna-exports/d6e6d190-eb4f-424c-9488-5574c6df462a/tasks/wdhshz8ab.output";

const base = JSON.parse(readFileSync(`${SP}/live/base-products.json`, "utf8"));
const wf = JSON.parse(readFileSync(OUT, "utf8"));
const enrichment = wf.result.enrichment;

const FEATURED = {
  "kesar-mango": "Bestseller",
  "alphonso-mango": "Seasonal",
  "1121-golden-sella-basmati-rice": "Premium",
  "1121-steam-basmati-rice": null,
  "cumin-seeds": "Top Grade",
  "turmeric-finger": null,
  "white-chickpeas-kabuli-chana": null,
  "natural-sesame-seeds": null,
  "toor-dal": null,
  "coriander-seeds": null,
};

let missing = 0;
const products = base.map((b) => {
  const e = enrichment[b.id] || {};
  if (!enrichment[b.id]) missing++;
  const featured = Object.prototype.hasOwnProperty.call(FEATURED, b.id);
  const badge = featured ? FEATURED[b.id] : null;
  return {
    id: b.id,
    slug: b.slug,
    name: b.name,
    category: b.category,
    categorySlug: b.categorySlug,
    shortDescription: e.shortDescription || b.siteShort || `Premium export-grade ${b.name}.`,
    description: e.description || b.siteDescription || b.siteShort || "",
    image: b.image,
    origin: e.origin || "India",
    availability: e.availability || "Year-round",
    applications: e.applications || [],
    packaging: e.packaging || ["Bulk export packaging", "Private-label options"],
    moq: e.moq || "Contact for MOQ",
    varieties: e.varieties || [],
    specifications: e.specifications || [],
    featured,
    ...(badge ? { badge } : {}),
    seo: {
      title: e.seoTitle || `${b.name} | Harikrushna Exports`,
      description: e.seoDescription || (e.shortDescription || b.siteShort || "").slice(0, 160),
      keywords: e.seoKeywords || [b.name, b.category, "Indian exporter"],
    },
  };
});

writeFileSync("c:/Harikrushna-exports/data/products.json", JSON.stringify(products, null, 2));

const withApps = products.filter((p) => p.applications.length).length;
const withSpecs = products.filter((p) => p.specifications.length).length;
console.log(`products.json written: ${products.length} products`);
console.log(`missing enrichment: ${missing} | with applications: ${withApps} | with specs: ${withSpecs}`);
console.log(`featured: ${products.filter((p) => p.featured).length}`);
console.log("sample:", JSON.stringify(products.find((p) => p.id === "kesar-mango"), null, 1).slice(0, 500));
