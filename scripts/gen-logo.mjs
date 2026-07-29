import sharp from "sharp";
import { mkdirSync } from "node:fs";

const SP =
  "C:/Users/Dell/AppData/Local/Temp/claude/c--Harikrushna-exports/d6e6d190-eb4f-424c-9488-5574c6df462a/scratchpad/assets";
const PUB = "c:/Harikrushna-exports/public";
mkdirSync(PUB, { recursive: true });

const LOGO = `${SP}/logo.png`;

// 1) Trimmed full-color logo (light backgrounds)
await sharp(LOGO)
  .trim({ threshold: 10 })
  .resize({ width: 560, withoutEnlargement: true })
  .png({ compressionLevel: 9 })
  .toFile(`${PUB}/logo.png`);

// 2) White monochrome logo (dark backgrounds) — recolor via alpha mask
{
  const trimmed = await sharp(LOGO).trim({ threshold: 10 }).resize({ width: 560 }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { data, info } = trimmed;
  for (let i = 0; i < data.length; i += info.channels) {
    data[i] = 255;
    data[i + 1] = 255;
    data[i + 2] = 255;
    // keep alpha (i+3)
  }
  await sharp(data, { raw: { width: info.width, height: info.height, channels: info.channels } })
    .png()
    .toFile(`${PUB}/logo-white.png`);
}

// 3) Emblem-only mark (left square of the lockup)
const meta = await sharp(LOGO).metadata();
const embW = Math.round(meta.height * 1.02);
await sharp(LOGO)
  .extract({ left: 0, top: 0, width: Math.min(embW, meta.width), height: meta.height })
  .trim({ threshold: 10 })
  .resize({ width: 200 })
  .png()
  .toFile(`${PUB}/logo-mark.png`);

// 4) App icon (favicon) — emblem padded to square on transparent
await sharp(LOGO)
  .extract({ left: 0, top: 0, width: Math.min(embW, meta.width), height: meta.height })
  .trim({ threshold: 10 })
  .resize({ width: 224, height: 224, fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
  .extend({ top: 16, bottom: 16, left: 16, right: 16, background: { r: 0, g: 0, b: 0, alpha: 0 } })
  .png()
  .toFile("c:/Harikrushna-exports/app/icon.png");

const sizes = await Promise.all(
  ["logo.png", "logo-white.png", "logo-mark.png"].map((f) =>
    sharp(`${PUB}/${f}`).metadata().then((m) => `${f}: ${m.width}x${m.height}`),
  ),
);
console.log("Generated:", sizes.join(" | "), "| app/icon.png");
