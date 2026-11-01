// Rasterises a small 4:3 flag PNG for every market in data/countries.json.
// Emoji flags don't render on Windows (they show as "KW", "GB"), so the
// Global Presence page uses these images instead.
// Source SVGs: flag-icons (MIT) — https://github.com/lipis/flag-icons
// Run: node scripts/gen-flags.mjs
import sharp from "sharp";
import { mkdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const ROOT = new URL("..", import.meta.url);
const OUT = new URL("public/images/flags/", ROOT);
mkdirSync(OUT, { recursive: true });

const countries = JSON.parse(readFileSync(new URL("data/countries.json", ROOT), "utf8"));

for (const { code } of countries) {
  const cc = code.toLowerCase();
  const res = await fetch(`https://cdn.jsdelivr.net/npm/flag-icons@7.2.3/flags/4x3/${cc}.svg`);
  if (!res.ok) throw new Error(`${cc}: HTTP ${res.status}`);
  const svg = Buffer.from(await res.arrayBuffer());

  // 40×30 = 2× the 20×15 display size.
  const { size } = await sharp(svg, { density: 300 })
    .resize(40, 30)
    .png({ compressionLevel: 9, palette: true })
    .toFile(fileURLToPath(new URL(`${cc}.png`, OUT)));
  console.log(cc, size);
}
