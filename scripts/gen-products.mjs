export const meta = {
  name: "harikrushna-products-enrich",
  description: "Enrich 106 real Harikrushna products (per category) with premium factual copy + export fields + SEO",
  phases: [{ title: "Enrich products" }],
};

const SCRATCH =
  "C:/Users/Dell/AppData/Local/Temp/claude/c--Harikrushna-exports/d6e6d190-eb4f-424c-9488-5574c6df462a/scratchpad/live";

const CATS = [
  { slug: "rice", label: "Rice" },
  { slug: "indian-spices", label: "Indian Spices" },
  { slug: "pulses", label: "Pulses" },
  { slug: "grain-flour", label: "Grain & Flour" },
  { slug: "oil-seeds", label: "Oil Seeds" },
  { slug: "fresh-mango", label: "Fresh Mango" },
  { slug: "fresh-fruit", label: "Fresh Fruit" },
  { slug: "fresh-vegetable", label: "Fresh Vegetable" },
  { slug: "pujapo-temple-item", label: "Pujapo (Temple Items)" },
  { slug: "fmcg-groceries", label: "FMCG & Groceries" },
];

const ITEM = {
  type: "object",
  additionalProperties: false,
  properties: {
    id: { type: "string", description: "MUST exactly match the input product id/slug" },
    shortDescription: { type: "string", description: "One buyer-facing sentence, < 150 chars, no HTML" },
    description: { type: "string", description: "2-4 sentence premium B2B export description, factual, grounded in the source text" },
    applications: { type: "array", items: { type: "string" }, minItems: 2, maxItems: 6 },
    packaging: { type: "array", items: { type: "string" }, minItems: 2, maxItems: 5 },
    moq: { type: "string", description: "Realistic minimum order, e.g. '1 x 20ft FCL' or 'Air cargo from 100 kg'" },
    varieties: { type: "array", items: { type: "string" }, minItems: 2, maxItems: 6, description: "Grades/types/related forms" },
    origin: { type: "string", description: "Realistic Indian sourcing region for this product" },
    availability: { type: "string", description: "e.g. 'Year-round' or 'Seasonal (March - June)'" },
    specifications: {
      type: "array", minItems: 3, maxItems: 6,
      items: {
        type: "object", additionalProperties: false,
        properties: { label: { type: "string" }, value: { type: "string" } },
        required: ["label", "value"],
      },
    },
    seoTitle: { type: "string", description: "< 60 chars, includes product + Harikrushna Exports" },
    seoDescription: { type: "string", description: "140-160 chars meta description" },
    seoKeywords: { type: "array", items: { type: "string" }, minItems: 4, maxItems: 8 },
  },
  required: ["id", "shortDescription", "description", "applications", "packaging", "moq", "varieties", "origin", "availability", "specifications", "seoTitle", "seoDescription", "seoKeywords"],
};

const SCHEMA = {
  type: "object", additionalProperties: false,
  properties: { items: { type: "array", items: ITEM } },
  required: ["items"],
};

phase("Enrich products");

const results = await parallel(
  CATS.map((c) => () =>
    agent(
      `You are a B2B agricultural-export copywriter for "Harikrushna Exports" (a real Indian agri-export company based in Halvad, Gujarat; founder Sandip Parmar; motto "The Quality We Trust"). They export grains, rice, spices, pulses, oil seeds, flours, FMCG groceries, temple/pooja items, fresh mangoes, fruits and vegetables to global markets.

Read the file (use the Read tool) at:
${SCRATCH}/cat-${c.slug}.json
It contains the REAL products in the "${c.label}" category, each with: id, name, category, siteShort (existing site short description), siteDescription (existing site text — may be empty).

For EACH product in that file, produce one enrichment object. Requirements:
- Use the real product name and any siteShort/siteDescription as factual grounding. Rewrite into clean, premium, professional corporate copy — do NOT copy verbatim, do NOT invent false claims or fake certifications.
- id MUST exactly equal the input product's id.
- shortDescription: crisp, buyer-facing, < 150 chars.
- description: 2-4 sentences, export-focused (quality, grading, packaging-readiness, target buyers). Factual and specific to this product.
- applications: real culinary/industrial/religious uses for THIS product.
- packaging: realistic EXPORT packaging (jute/PP bags & cartons for dry goods; vacuum packs for powders; corrugated boxes/crates with liners for fresh produce; ventilated boxes for fruit; private-label options). Fresh items in kg cartons.
- moq: realistic — dry goods in FCL/MT; fresh/perishables often 'Air cargo from 100 kg' or reefer FCL.
- varieties: grades, sizes, or related forms genuinely applicable.
- origin: a realistic Indian sourcing region for this specific product (e.g. basmati -> Punjab/Haryana; Alphonso mango -> Ratnagiri, Maharashtra; cumin -> Unjha, Gujarat; groundnut -> Gujarat; turmeric -> Erode/Sangli). Base it on where the crop is actually grown in India.
- availability: 'Year-round' for staples; realistic seasons for fresh fruit/veg/mango.
- specifications: 3-6 relevant technical label/value pairs (e.g. Moisture, Purity, Grade, Grain length, Admixture, Shelf life, Brix, Size count). Realistic values.
- SEO: seoTitle (<60 chars), seoDescription (140-160 chars), seoKeywords (4-8, include export/India/product terms).

Return ALL products from the file (do not skip any). Professional, factual, no emojis.`,
      { label: `enrich:${c.slug}`, agentType: "general-purpose", schema: SCHEMA },
    ),
  ),
);

const enrichment = {};
CATS.forEach((c, i) => {
  const items = results[i]?.items || [];
  for (const it of items) enrichment[it.id] = it;
});

return { enrichment, counts: CATS.map((c, i) => ({ cat: c.slug, n: results[i]?.items?.length || 0 })) };
