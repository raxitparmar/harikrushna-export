"use client";

import * as THREE from "three";

import { COL, rng } from "./kit";
import { tileNoise } from "./realism";

/** The page's display font (next/font exposes it as a CSS variable). */
export function displayFont() {
  if (typeof window === "undefined") return "sans-serif";
  const v = getComputedStyle(document.documentElement).getPropertyValue("--font-display").trim();
  return v || "Manrope, 'Segoe UI', sans-serif";
}

function canvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")!] as const;
}

function tex(c: HTMLCanvasElement, srgb = true) {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.needsUpdate = true;
  return t;
}

/** Trapezoidal corrugation (vertical ribs) as a tangent-space normal map. */
export function corrugationNormal(period = 32) {
  const [c, g] = canvas(period * 4, 4);
  const img = g.createImageData(c.width, c.height);
  for (let x = 0; x < c.width; x++) {
    const f = (x % period) / period; // flat · slope · flat · slope
    const nx = f < 0.3 ? 0 : f < 0.5 ? -0.72 : f < 0.8 ? 0 : 0.72;
    const nz = Math.sqrt(1 - nx * nx);
    for (let y = 0; y < c.height; y++) {
      const i = (y * c.width + x) * 4;
      img.data[i] = (nx * 0.5 + 0.5) * 255;
      img.data[i + 1] = 128;
      img.data[i + 2] = (nz * 0.5 + 0.5) * 255;
      img.data[i + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  return t;
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement | null>((resolve) => {
    const im = new Image();
    im.onload = () => resolve(im);
    im.onerror = () => resolve(null);
    im.src = src;
  });
}

/** Draws the HE emblem in a white roundel. */
function roundel(g: CanvasRenderingContext2D, logo: HTMLImageElement | null, cx: number, cy: number, r: number) {
  g.save();
  g.fillStyle = "#ffffff";
  g.beginPath();
  g.arc(cx, cy, r, 0, Math.PI * 2);
  g.fill();
  if (logo) {
    const s = r * 1.55;
    g.drawImage(logo, cx - s / 2, cy - (s * 196) / 200 / 2, s, (s * 196) / 200);
  }
  g.restore();
}

function ribShade(g: CanvasRenderingContext2D, w: number, h: number, ribs: number, alpha = 0.07) {
  const step = w / ribs;
  for (let i = 0; i < ribs; i++) {
    g.fillStyle = `rgba(0,0,0,${alpha})`;
    g.fillRect(i * step + step * 0.3, 0, step * 0.2, h);
    g.fillStyle = `rgba(255,255,255,${alpha * 0.6})`;
    g.fillRect(i * step + step * 0.8, 0, step * 0.2, h);
  }
}

/** Light road-and-sea weathering: paint grain, rain streaks from the roof rail, dust at the base. */
function weather(g: CanvasRenderingContext2D, W: number, H: number, seed: number) {
  const r = rng(seed);
  g.save();
  g.globalCompositeOperation = "overlay";
  g.globalAlpha = 0.14;
  g.fillStyle = g.createPattern(noiseCanvas(256, 6, 4, seed, 1.4), "repeat")!;
  g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = "source-over";
  g.globalAlpha = 1;
  for (let i = 0; i < W / 26; i++) {
    const x = r() * W;
    const len = H * (0.15 + r() * 0.45);
    const grad = g.createLinearGradient(0, 14, 0, 14 + len);
    grad.addColorStop(0, `rgba(40,32,22,${0.08 + r() * 0.1})`);
    grad.addColorStop(1, "rgba(40,32,22,0)");
    g.fillStyle = grad;
    g.fillRect(x, 14, 2 + r() * 5, len);
  }
  const dust = g.createLinearGradient(0, H * 0.72, 0, H);
  dust.addColorStop(0, "rgba(150,120,80,0)");
  dust.addColorStop(1, "rgba(150,120,80,0.28)");
  g.fillStyle = dust;
  g.fillRect(0, H * 0.72, W, H * 0.28);
  g.restore();
}

/** Long side of the Harikrushna 40ft container. */
export async function containerSideTexture() {
  const font = displayFont();
  try {
    await document.fonts.load(`800 120px ${font}`);
  } catch {}
  const logo = await loadImage("/logo-mark.png");
  const W = 2048, H = 436;
  const [c, g] = canvas(W, H);
  const grd = g.createLinearGradient(0, 0, 0, H);
  grd.addColorStop(0, "#17633c");
  grd.addColorStop(1, "#11512f");
  g.fillStyle = grd;
  g.fillRect(0, 0, W, H);
  ribShade(g, W, H, 64);
  // top + bottom rails
  g.fillStyle = "rgba(0,0,0,0.22)";
  g.fillRect(0, 0, W, 16);
  g.fillRect(0, H - 22, W, 22);
  // saffron band
  g.fillStyle = COL.saffron;
  g.fillRect(0, H - 92, W, 26);
  roundel(g, logo, 250, 190, 118);
  g.fillStyle = "#ffffff";
  g.font = `800 132px ${font}`;
  g.textBaseline = "alphabetic";
  g.fillText("HARIKRUSHNA", 420, 214);
  g.font = `700 64px ${font}`;
  g.fillStyle = "rgba(255,255,255,0.92)";
  g.fillText("E X P O R T S", 426, 300);
  g.font = `600 44px ${font}`;
  g.fillStyle = "#ffd8b0";
  g.textAlign = "right";
  g.fillText("The Quality We Trust", W - 90, 300);
  g.font = `700 30px ${font}`;
  g.fillStyle = "rgba(255,255,255,0.8)";
  g.fillText("HKEU 210741 2   ·   45G1", W - 90, 76);
  weather(g, W, H, 41);
  return tex(c);
}

/** Rear doors (one texture shared, flipped per door via UV repeat). */
export async function containerDoorTexture() {
  const font = displayFont();
  const W = 512, H = 544;
  const [c, g] = canvas(W, H);
  g.fillStyle = "#145a36";
  g.fillRect(0, 0, W, H);
  // horizontal door corrugation
  for (let y = 0; y < H; y += 34) {
    g.fillStyle = "rgba(0,0,0,0.08)";
    g.fillRect(0, y + 10, W, 8);
    g.fillStyle = "rgba(255,255,255,0.05)";
    g.fillRect(0, y + 24, W, 6);
  }
  g.fillStyle = "rgba(0,0,0,0.25)";
  g.fillRect(0, 0, W, 14);
  g.fillRect(0, H - 14, W, 14);
  g.fillStyle = COL.saffron;
  g.fillRect(0, H - 110, W, 18);
  g.fillStyle = "#ffffff";
  g.font = `800 54px ${font}`;
  g.fillText("HARIKRUSHNA", 36, 112);
  g.font = `600 30px ${font}`;
  g.fillStyle = "rgba(255,255,255,0.8)";
  g.fillText("HKEU 210741 2", 36, 160);
  g.fillText("MAX GROSS 30,480 KG", 36, 200);
  weather(g, W, H, 42);
  return tex(c);
}

/** Small tileable noise canvas used to break up flat paint (grain, blotches). */
function noiseCanvas(size: number, base: number, octaves: number, seed: number, contrast = 2) {
  const n = tileNoise(size, base, octaves, seed, 0.55);
  const [c, g] = canvas(size, size);
  const img = g.createImageData(size, size);
  for (let i = 0; i < size * size; i++) {
    const v = Math.max(0, Math.min(255, (0.5 + (n[i] - 0.5) * contrast) * 255));
    img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = v;
    img.data[i * 4 + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  return c;
}

/** Saurashtra farmland seen from above: crops, dry stubble and ploughed soil, field bunds. */
export function fieldsTexture() {
  const W = 2048;
  const [c, g] = canvas(W, W);
  const r = rng(7);
  g.fillStyle = "#8a8a5a";
  g.fillRect(0, 0, W, W);
  const palette = [
    "#6f8a45", "#7c9a4c", "#617f3d", "#89a258", "#5a763a", // green crops (cotton, groundnut)
    "#a9a067", "#b8aa70", "#9c9461", // dry stubble / wheat
    "#9a7f58", "#8c7150", "#a38a63", // ploughed soil
    "#bfae5c", // mustard
  ];
  const cell = 128;
  for (let y = 0; y < W; y += cell) {
    for (let x = 0; x < W; x += cell) {
      const w = cell * (r() < 0.35 ? 2 : 1);
      const h = cell * (r() < 0.3 ? 2 : 1);
      const col = palette[Math.floor(r() * palette.length)];
      // subtle within-field gradient (irrigation, soil moisture)
      const grad = g.createLinearGradient(x, y, x + w * (0.5 + r()), y + h * r());
      grad.addColorStop(0, col);
      grad.addColorStop(1, shade(col, 0.88 + r() * 0.2));
      g.fillStyle = grad;
      g.fillRect(x + 2, y + 2, w - 4, h - 4);
      // crop rows / furrows
      const soil = col.startsWith("#9") || col.startsWith("#8c") || col.startsWith("#a3");
      g.strokeStyle = soil ? "rgba(60,40,20,0.22)" : "rgba(30,45,15,0.2)";
      g.lineWidth = soil ? 2 : 2.5;
      const vertical = r() < 0.5;
      const step = soil ? 5 : 6 + Math.floor(r() * 3);
      for (let k = 5; k < (vertical ? w : h) - 5; k += step) {
        g.beginPath();
        if (vertical) {
          g.moveTo(x + k, y + 4);
          g.lineTo(x + k + (r() - 0.5) * 3, y + h - 4);
        } else {
          g.moveTo(x + 4, y + k);
          g.lineTo(x + w - 4, y + k + (r() - 0.5) * 3);
        }
        g.stroke();
      }
      // field bunds (raised earth edges with grass)
      g.strokeStyle = "rgba(128,112,72,0.75)";
      g.lineWidth = 4;
      g.strokeRect(x + 2, y + 2, w - 4, h - 4);
      g.strokeStyle = "rgba(92,112,58,0.5)";
      g.lineWidth = 1.5;
      g.strokeRect(x + 4, y + 4, w - 8, h - 8);
    }
  }
  // break the paint up: fine grain + large soft blotches
  g.globalCompositeOperation = "overlay";
  g.globalAlpha = 0.45;
  const grain = noiseCanvas(256, 24, 4, 17, 1.8);
  g.fillStyle = g.createPattern(grain, "repeat")!;
  g.fillRect(0, 0, W, W);
  g.globalAlpha = 0.5;
  g.drawImage(noiseCanvas(256, 4, 5, 18, 1.6), 0, 0, W, W);
  g.globalCompositeOperation = "source-over";
  g.globalAlpha = 1;
  const t = tex(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

function shade(hex: string, k: number) {
  const col = new THREE.Color(hex);
  col.multiplyScalar(k);
  return "#" + col.getHexString();
}

/** Worn asphalt: grain, darker wheel tracks, repair patches, faded markings. */
export function roadTexture() {
  const W = 1024;
  const H = 256;
  const [c, g] = canvas(W, H);
  const r = rng(3);
  g.fillStyle = "#4c4f51";
  g.fillRect(0, 0, W, H);
  // wheel tracks (oil + rubber) in both lanes
  for (const y of [60, 100, 156, 196]) {
    const grad = g.createLinearGradient(0, y - 14, 0, y + 14);
    grad.addColorStop(0, "rgba(30,30,32,0)");
    grad.addColorStop(0.5, "rgba(30,30,32,0.22)");
    grad.addColorStop(1, "rgba(30,30,32,0)");
    g.fillStyle = grad;
    g.fillRect(0, y - 14, W, 28);
  }
  // repair patches
  for (let i = 0; i < 6; i++) {
    g.fillStyle = r() < 0.5 ? "rgba(40,42,44,0.45)" : "rgba(110,110,106,0.25)";
    g.fillRect(r() * W, 30 + r() * (H - 90), 40 + r() * 120, 18 + r() * 40);
  }
  // hairline cracks
  g.strokeStyle = "rgba(25,25,25,0.35)";
  g.lineWidth = 1;
  for (let i = 0; i < 26; i++) {
    let x = r() * W;
    let y = 30 + r() * (H - 60);
    g.beginPath();
    g.moveTo(x, y);
    for (let k = 0; k < 6; k++) {
      x += (r() - 0.3) * 22;
      y += (r() - 0.5) * 12;
      g.lineTo(x, y);
    }
    g.stroke();
  }
  // markings: white edge lines, dashed centre line
  g.fillStyle = "#e9e6dc";
  g.fillRect(0, 16, W, 7);
  g.fillRect(0, H - 23, W, 7);
  g.fillStyle = "#e9e6dc";
  for (let x = 0; x < W; x += 256) g.fillRect(x, H / 2 - 4, 150, 8);
  // grain over everything (also wears the paint)
  g.globalCompositeOperation = "overlay";
  g.globalAlpha = 0.16;
  g.fillStyle = g.createPattern(noiseCanvas(128, 32, 3, 33, 1.6), "repeat")!;
  g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = "source-over";
  g.globalAlpha = 1;
  for (let i = 0; i < 5000; i++) {
    g.fillStyle = r() < 0.5 ? "rgba(255,255,255,0.035)" : "rgba(0,0,0,0.06)";
    g.fillRect(r() * W, r() * H, 1.5, 1.5);
  }
  const t = tex(c);
  t.wrapS = THREE.RepeatWrapping;
  return t;
}

/** Green highway / facility sign. */
export async function signTexture(lines: { text: string; size: number; color?: string; weight?: number }[], w = 1024, h = 512, bg = "#0f6b3b") {
  const font = displayFont();
  try {
    await document.fonts.load(`700 60px ${font}`);
  } catch {}
  const [c, g] = canvas(w, h);
  g.fillStyle = bg;
  g.fillRect(0, 0, w, h);
  g.strokeStyle = "#ffffff";
  g.lineWidth = 10;
  g.strokeRect(18, 18, w - 36, h - 36);
  const total = lines.reduce((a, l) => a + l.size * 1.25, 0);
  let y = h / 2 - total / 2;
  g.textAlign = "center";
  g.textBaseline = "top";
  for (const l of lines) {
    g.fillStyle = l.color ?? "#ffffff";
    g.font = `${l.weight ?? 700} ${l.size}px ${font}`;
    g.fillText(l.text, w / 2, y);
    y += l.size * 1.25;
  }
  return tex(c);
}

/** Facade signboard for the Halvad packhouse. */
export async function facadeSignTexture() {
  const font = displayFont();
  try {
    await document.fonts.load(`800 120px ${font}`);
  } catch {}
  const logo = await loadImage("/logo-mark.png");
  const W = 2048, H = 384;
  const [c, g] = canvas(W, H);
  g.fillStyle = "#ffffff";
  g.fillRect(0, 0, W, H);
  g.fillStyle = COL.saffron;
  g.fillRect(0, H - 26, W, 26);
  if (logo) g.drawImage(logo, 60, 44, 290, 284);
  g.fillStyle = "#0f4a2c";
  g.textBaseline = "alphabetic";
  // shrink the name until it fits beside the logo
  let size = 150;
  g.font = `800 ${size}px ${font}`;
  while (size > 80 && g.measureText("HARIKRUSHNA EXPORTS").width > W - 400 - 70) {
    size -= 4;
    g.font = `800 ${size}px ${font}`;
  }
  g.fillText("HARIKRUSHNA EXPORTS", 400, 210);
  g.font = `600 64px ${font}`;
  g.fillStyle = "#4b5a52";
  g.fillText("Halvad, Gujarat  ·  The Quality We Trust", 404, 300);
  return tex(c);
}

/** Rows of windows for the ship's accommodation block. */
/**
 * One face of a ship's accommodation block: `decks` storeys of framed windows
 * (sky reflected in the glass), deck seams, a door or two and rust weeping
 * from the window corners. `cols` windows per storey.
 */
export function windowsTexture(cols = 8, decks = 5, seed = 1, door = false) {
  const W = Math.max(256, cols * 96);
  const H = 1024;
  const [c, g] = canvas(W, H);
  const r = rng(40 + seed);
  const base = g.createLinearGradient(0, 0, 0, H);
  base.addColorStop(0, "#f1f2ef");
  base.addColorStop(1, "#dfe1dc");
  g.fillStyle = base;
  g.fillRect(0, 0, W, H);
  const rowH = H / decks;
  const colW = W / cols;
  for (let d = 0; d < decks; d++) {
    const top = d * rowH;
    // deck seam + its shadow
    g.fillStyle = "rgba(60,64,62,0.22)";
    g.fillRect(0, top, W, 5);
    g.fillStyle = "rgba(255,255,255,0.35)";
    g.fillRect(0, top + 5, W, 2);
    const wh = rowH * (d === 0 ? 0.42 : 0.34);
    const wy = top + rowH * 0.3;
    for (let k = 0; k < cols; k++) {
      const cx = colW * (k + 0.5);
      const ground = d === decks - 1;
      if (door && ground && k === 1) {
        g.fillStyle = "#c7cbc6";
        g.fillRect(cx - colW * 0.22, top + rowH * 0.22, colW * 0.44, rowH * 0.78);
        g.strokeStyle = "rgba(40,44,46,0.5)";
        g.lineWidth = 3;
        g.strokeRect(cx - colW * 0.22, top + rowH * 0.22, colW * 0.44, rowH * 0.78);
        continue;
      }
      if (ground && r() < 0.5) continue;
      const ww = colW * (d === 0 ? 0.74 : 0.5);
      const x0 = cx - ww / 2;
      // frame
      g.fillStyle = "#b9beba";
      g.fillRect(x0 - 4, wy - 4, ww + 8, wh + 8);
      // glass: sky reflection on top, dark interior below
      const gl = g.createLinearGradient(0, wy, 0, wy + wh);
      const lit = r();
      gl.addColorStop(0, lit > 0.85 ? "#9fb3bf" : "#7d93a1");
      gl.addColorStop(0.45, "#3d5260");
      gl.addColorStop(1, "#1d2a31");
      g.fillStyle = gl;
      g.fillRect(x0, wy, ww, wh);
      if (lit > 0.7) {
        // a curtain or blind half-drawn
        g.fillStyle = "rgba(225,220,205,0.55)";
        g.fillRect(x0, wy, ww, wh * (0.25 + r() * 0.4));
      }
      // mullion on the wide bridge-deck windows
      if (d === 0) {
        g.fillStyle = "#aeb3af";
        g.fillRect(cx - 2, wy, 4, wh);
      }
      // rust weeping from the lower corners
      for (const sx of [x0 + 2, x0 + ww - 4]) {
        if (r() < 0.45) continue;
        const len = 20 + r() * 70;
        const st = g.createLinearGradient(0, wy + wh, 0, wy + wh + len);
        st.addColorStop(0, `rgba(122,78,44,${0.16 + r() * 0.16})`);
        st.addColorStop(1, "rgba(122,78,44,0)");
        g.fillStyle = st;
        g.fillRect(sx, wy + wh + 4, 2 + r() * 3, len);
      }
    }
  }
  // overall grime: soft streaks down the plating
  g.globalCompositeOperation = "multiply";
  for (let i = 0; i < 40; i++) {
    const x = r() * W;
    const y = r() * H;
    const len = 60 + r() * 220;
    const st = g.createLinearGradient(0, y, 0, y + len);
    st.addColorStop(0, "rgba(150,146,136,0)");
    st.addColorStop(0.3, `rgba(170,166,156,${0.18 + r() * 0.2})`);
    st.addColorStop(1, "rgba(150,146,136,0)");
    g.fillStyle = st;
    g.fillRect(x, y, 3 + r() * 10, len);
  }
  g.globalCompositeOperation = "source-over";
  return tex(c);
}

/** Ship railing (2.4 m tile, 1 m tall, alpha-tested): top rail, two mid rails, stanchions. */
export function railingTexture() {
  const [c, g] = canvas(256, 128);
  g.clearRect(0, 0, 256, 128);
  g.fillStyle = "#eceeea";
  g.fillRect(0, 0, 256, 9); // top rail
  g.fillRect(0, 50, 256, 5);
  g.fillRect(0, 90, 256, 5);
  for (const x of [0, 128]) g.fillRect(x, 0, 7, 128); // stanchions every 1.2 m
  g.fillStyle = "rgba(0,0,0,0.25)";
  g.fillRect(0, 8, 256, 2);
  const t = tex(c);
  t.wrapS = THREE.RepeatWrapping;
  return t;
}

/** Port apron (24 m tile): cast slabs with joints, tyre scuffs, oil drips and rust stains. */
export function quayTexture() {
  const W = 1024;
  const [c, g] = canvas(W, W);
  const r = rng(31);
  const slab = W / 4; // 6 m slabs
  for (let y = 0; y < 4; y++) {
    for (let x = 0; x < 4; x++) {
      g.fillStyle = shade("#97948c", 0.94 + r() * 0.1);
      g.fillRect(x * slab, y * slab, slab, slab);
    }
  }
  // mottling
  g.globalCompositeOperation = "overlay";
  g.globalAlpha = 0.2;
  g.fillStyle = g.createPattern(noiseCanvas(256, 8, 4, 33, 1.2), "repeat")!;
  g.fillRect(0, 0, W, W);
  g.globalAlpha = 0.4;
  g.drawImage(noiseCanvas(256, 3, 5, 34, 1.4), 0, 0, W, W);
  g.globalCompositeOperation = "source-over";
  g.globalAlpha = 1;
  // draws `f` at (x, y) and at its wrapped copies so the tile stays seamless
  const wrapped = (x: number, y: number, rad: number, f: (x: number, y: number) => void) => {
    for (const dx of [0, -W, W]) {
      for (const dy of [0, -W, W]) {
        if (x + dx + rad < 0 || x + dx - rad > W || y + dy + rad < 0 || y + dy - rad > W) continue;
        f(x + dx, y + dy);
      }
    }
  };
  // tyre scuffs along the quay (straddle carriers, trucks)
  for (let i = 0; i < 70; i++) {
    const x = r() * W, y = r() * W, len = 160 + r() * 520, bend = (r() - 0.5) * 40;
    g.strokeStyle = `rgba(38,36,34,${0.035 + r() * 0.06})`;
    g.lineWidth = 5 + r() * 9;
    wrapped(x + len / 2, y, len, (cx, cy) => {
      g.beginPath();
      g.moveTo(cx - len / 2, cy);
      g.quadraticCurveTo(cx, cy + bend, cx + len / 2, cy + bend * 0.3);
      g.stroke();
    });
  }
  const blob = (rgba: string, n: number, rMin: number, rMax: number) => {
    for (let i = 0; i < n; i++) {
      const x = r() * W, y = r() * W, rad = rMin + r() * (rMax - rMin);
      wrapped(x, y, rad, (cx, cy) => {
        const gr = g.createRadialGradient(cx, cy, 0, cx, cy, rad);
        gr.addColorStop(0, rgba);
        gr.addColorStop(1, rgba.replace(/[\d.]+\)$/, "0)"));
        g.fillStyle = gr;
        g.beginPath();
        g.ellipse(cx, cy, rad, rad * (0.6 + r() * 0.5), r() * Math.PI, 0, Math.PI * 2);
        g.fill();
      });
    }
  };
  blob("rgba(112,84,58,0.14)", 16, 30, 90); // rust / tidewater stains
  blob("rgba(28,26,24,0.28)", 46, 4, 20); // oil drips
  blob("rgba(255,255,255,0.08)", 20, 30, 80); // dried salt
  // joints with a chipped light lip
  g.fillStyle = "rgba(44,42,40,0.6)";
  for (let k = 0; k <= 4; k++) {
    g.fillRect(k * slab - 2, 0, 4, W);
    g.fillRect(0, k * slab - 2, W, 4);
  }
  g.fillStyle = "rgba(255,255,255,0.1)";
  for (let k = 0; k <= 4; k++) {
    g.fillRect(k * slab + 2, 0, 2, W);
    g.fillRect(0, k * slab + 2, W, 2);
  }
  // hairline cracks
  g.strokeStyle = "rgba(50,48,45,0.35)";
  g.lineWidth = 1.2;
  for (let i = 0; i < 18; i++) {
    let x = r() * W, y = r() * W;
    g.beginPath();
    g.moveTo(x, y);
    for (let s = 0; s < 6; s++) {
      x += (r() - 0.5) * 50;
      y += (r() - 0.5) * 50;
      g.lineTo(x, y);
    }
    g.stroke();
  }
  const t = tex(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
