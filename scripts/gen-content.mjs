export const meta = {
  name: "harikrushna-content",
  description: "Generate rich JSON content for Harikrushna Exports (products, FAQs, testimonials, news, certificates)",
  phases: [{ title: "Generate content" }],
};

const U = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1200&q=80`;

// Canonical product catalogue — fixed identity + verified images. Agent only writes prose.
const CATALOGUE = [
  { id: "basmati-rice", name: "Basmati Rice", category: "Grains & Cereals", image: U("photo-1586201375761-83865001e31c"), origin: "Punjab & Haryana, India", featured: true, badge: "Best Seller" },
  { id: "non-basmati-rice", name: "Non-Basmati Rice", category: "Grains & Cereals", image: U("photo-1536304993881-ff6e9eefa2a6"), origin: "Andhra Pradesh, India", featured: false },
  { id: "wheat", name: "Milling Wheat", category: "Grains & Cereals", image: U("photo-1574323347407-f5e1ad6d020b"), origin: "Madhya Pradesh, India", featured: false },
  { id: "maize", name: "Yellow Maize", category: "Grains & Cereals", image: U("photo-1551754655-cd27e38d2076"), origin: "Karnataka, India", featured: false },
  { id: "turmeric", name: "Turmeric", category: "Spices", image: U("photo-1615485290382-441e4d049cb5"), origin: "Erode, Tamil Nadu", featured: true, badge: "High Curcumin" },
  { id: "red-chili", name: "Red Chili", category: "Spices", image: U("photo-1583258292688-d0213dc5a3a8"), origin: "Guntur, Andhra Pradesh", featured: true },
  { id: "cumin-seeds", name: "Cumin Seeds", category: "Spices", image: U("photo-1596040033229-a9821ebd058d"), origin: "Unjha, Gujarat", featured: false },
  { id: "coriander-seeds", name: "Coriander Seeds", category: "Spices", image: U("photo-1509358271058-acd22cc93898"), origin: "Rajasthan, India", featured: false },
  { id: "chickpeas", name: "Kabuli Chickpeas", category: "Pulses & Lentils", image: U("photo-1515543237350-b3eea1ec8082"), origin: "Maharashtra, India", featured: true },
  { id: "red-lentils", name: "Red Lentils", category: "Pulses & Lentils", image: U("photo-1611095973763-414019e72400"), origin: "Madhya Pradesh, India", featured: false },
  { id: "green-mung", name: "Green Mung Beans", category: "Pulses & Lentils", image: U("photo-1596797038530-2c107229654b"), origin: "Rajasthan, India", featured: false },
  { id: "mango", name: "Fresh Alphonso Mango", category: "Fresh Fruits", image: U("photo-1553279768-865429fa0078"), origin: "Ratnagiri, Maharashtra", featured: true, badge: "Seasonal" },
  { id: "pomegranate", name: "Pomegranate", category: "Fresh Fruits", image: U("photo-1541344999736-83eca272f6fc"), origin: "Solapur, Maharashtra", featured: false },
  { id: "onion", name: "Fresh Red Onion", category: "Fresh Vegetables", image: U("photo-1518977956812-cd3dbadaaf31"), origin: "Nashik, Maharashtra", featured: false },
  { id: "groundnut", name: "Groundnut Kernels", category: "Oil Seeds", image: U("photo-1567892737950-30c4db37cd89"), origin: "Gujarat, India", featured: false },
  { id: "sesame-seeds", name: "Sesame Seeds", category: "Oil Seeds", image: U("photo-1615485500704-8e990f9900f7"), origin: "Gujarat, India", featured: false },
];

const PROSE_SCHEMA = {
  type: "object",
  additionalProperties: false,
  properties: {
    items: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          id: { type: "string" },
          shortDescription: { type: "string", description: "One punchy sentence, max 120 chars" },
          description: { type: "string", description: "2-3 sentence B2B export description" },
          packaging: { type: "array", items: { type: "string" }, minItems: 2, maxItems: 4 },
          moq: { type: "string", description: "Minimum order quantity, e.g. '1 x 20ft FCL'" },
          varieties: { type: "array", items: { type: "string" }, minItems: 2, maxItems: 5 },
          specifications: {
            type: "array",
            minItems: 4, maxItems: 6,
            items: {
              type: "object",
              additionalProperties: false,
              properties: { label: { type: "string" }, value: { type: "string" } },
              required: ["label", "value"],
            },
          },
        },
        required: ["id", "shortDescription", "description", "packaging", "moq", "varieties", "specifications"],
      },
    },
  },
  required: ["items"],
};

const FAQ_SCHEMA = {
  type: "object", additionalProperties: false,
  properties: {
    items: {
      type: "array", minItems: 18, maxItems: 22,
      items: {
        type: "object", additionalProperties: false,
        properties: {
          id: { type: "string" },
          category: { type: "string", enum: ["Products & Quality", "Orders & Pricing", "Shipping & Logistics", "Payment & Documentation", "Certifications & Compliance"] },
          question: { type: "string" },
          answer: { type: "string", description: "2-4 sentence helpful answer for an international B2B buyer" },
        },
        required: ["id", "category", "question", "answer"],
      },
    },
  },
  required: ["items"],
};

const TESTIMONIAL_SCHEMA = {
  type: "object", additionalProperties: false,
  properties: {
    items: {
      type: "array", minItems: 8, maxItems: 8,
      items: {
        type: "object", additionalProperties: false,
        properties: {
          id: { type: "string" },
          quote: { type: "string", description: "2-3 sentences, authentic B2B buyer voice" },
          author: { type: "string" },
          role: { type: "string" },
          company: { type: "string" },
          country: { type: "string" },
          countryCode: { type: "string", description: "ISO 3166-1 alpha-2, uppercase" },
          rating: { type: "integer", minimum: 4, maximum: 5 },
        },
        required: ["id", "quote", "author", "role", "company", "country", "countryCode", "rating"],
      },
    },
  },
  required: ["items"],
};

const NEWS_SCHEMA = {
  type: "object", additionalProperties: false,
  properties: {
    items: {
      type: "array", minItems: 6, maxItems: 6,
      items: {
        type: "object", additionalProperties: false,
        properties: {
          id: { type: "string" },
          slug: { type: "string" },
          title: { type: "string" },
          excerpt: { type: "string", description: "1-2 sentence summary" },
          category: { type: "string", enum: ["Company News", "Market Insights", "Sustainability", "Logistics", "Quality"] },
          date: { type: "string", description: "ISO date in 2024-2025, e.g. 2025-03-14" },
          readTime: { type: "string", description: "e.g. '4 min read'" },
        },
        required: ["id", "slug", "title", "excerpt", "category", "date", "readTime"],
      },
    },
  },
  required: ["items"],
};

const CERT_SCHEMA = {
  type: "object", additionalProperties: false,
  properties: {
    items: {
      type: "array", minItems: 8, maxItems: 8,
      items: {
        type: "object", additionalProperties: false,
        properties: {
          id: { type: "string" },
          title: { type: "string", description: "Certification name e.g. 'ISO 22000:2018'" },
          issuer: { type: "string" },
          description: { type: "string", description: "1-2 sentences on what it certifies" },
          year: { type: "string", description: "Year obtained, e.g. '2016'" },
        },
        required: ["id", "title", "issuer", "description", "year"],
      },
    },
  },
  required: ["items"],
};

phase("Generate content");

const catalogueForPrompt = CATALOGUE.map((c) => `${c.id} — ${c.name} (${c.category}, origin ${c.origin})`).join("\n");

const [prose, faqs, testimonials, news, certs] = await parallel([
  () => agent(
    `You are a B2B agricultural export copywriter for "Harikrushna Exports", a premium Indian agri exporter. Write export-grade product prose for EACH of these ${CATALOGUE.length} products. Return one item per product using the EXACT id given.\n\nProducts:\n${catalogueForPrompt}\n\nFor each: a crisp shortDescription (buyer-facing, <120 chars), a 2-3 sentence description emphasising quality/grading/export-readiness, realistic packaging options (jute/PP bags, vacuum packs, cartons with weights), a realistic MOQ (containers/FCL/MT), 2-5 varieties/grades, and 4-6 technical specifications (label/value pairs like Moisture, Purity, Broken %, Grade, Shelf Life, Admixture). Keep it factual and professional — no hype, no emojis.`,
    { label: "products-prose", schema: PROSE_SCHEMA }
  ),
  () => agent(
    `Write 18-22 FAQ entries for "Harikrushna Exports", a premium Indian agricultural export company selling to international importers, distributors, wholesalers and retail chains. Spread questions across all five categories. Cover: minimum order quantities, sampling, private labelling, Incoterms (FOB/CIF/CFR), lead times, payment terms (LC/TT/advance), documentation (phytosanitary, COO, packing list), container loading, quality guarantees, rejections/claims, certifications, custom packaging, port of loading (Mundra/Nhava Sheva). Answers must be genuinely helpful, 2-4 sentences, professional.`,
    { label: "faqs", schema: FAQ_SCHEMA }
  ),
  () => agent(
    `Write 8 authentic-sounding client testimonials for "Harikrushna Exports" (Indian agri exporter). Buyers are importers/distributors/retail-chain procurement heads from diverse countries (e.g. UAE, UK, USA, Germany, Netherlands, Singapore, Kenya, Vietnam). Each quote 2-3 sentences praising specific things: consistent quality, reliable shipping, documentation accuracy, responsiveness, competitive pricing. Vary the voice. Use realistic non-cliché names, company names, roles. countryCode = ISO alpha-2 uppercase. rating mostly 5, a couple 4.`,
    { label: "testimonials", schema: TESTIMONIAL_SCHEMA }
  ),
  () => agent(
    `Write 6 news/blog article entries for "Harikrushna Exports" agricultural export company, dated across 2024-2025 (most recent first ordering not required). Mix categories: company milestones, market insights (e.g. global spice demand, basmati exports), sustainability/farmer programmes, logistics/freight, quality/certification. Titles should be specific and credible, excerpts 1-2 sentences. slug = kebab-case of title.`,
    { label: "news", schema: NEWS_SCHEMA }
  ),
  () => agent(
    `List 8 internationally recognised food-safety and trade certifications/accreditations a premium Indian agricultural exporter would credibly hold. Include: ISO 22000:2018, HACCP, APEDA Registration, FSSAI License, US FDA Registration, Global G.A.P., Spices Board of India, and an Organic (NPOP/NOP) certification. For each give issuer and a 1-2 sentence description of what it certifies. year between 2011 and 2022.`,
    { label: "certificates", schema: CERT_SCHEMA }
  ),
]);

// Merge canonical product identity with generated prose.
const proseById = Object.fromEntries((prose?.items || []).map((p) => [p.id, p]));
const products = CATALOGUE.map((c) => {
  const p = proseById[c.id] || {};
  return {
    id: c.id,
    slug: c.id,
    name: c.name,
    category: c.category,
    shortDescription: p.shortDescription || `Premium export-grade ${c.name.toLowerCase()}.`,
    description: p.description || "",
    image: c.image,
    origin: c.origin,
    packaging: p.packaging || ["50 kg PP bags", "25 kg cartons", "Custom private label"],
    moq: p.moq || "1 x 20ft FCL",
    varieties: p.varieties || ["Standard", "Premium"],
    specifications: p.specifications || [],
    featured: c.featured,
    ...(c.badge ? { badge: c.badge } : {}),
  };
});

return {
  products,
  faqs: (faqs?.items || []),
  testimonials: (testimonials?.items || []),
  news: (news?.items || []),
  certificates: (certs?.items || []),
};
