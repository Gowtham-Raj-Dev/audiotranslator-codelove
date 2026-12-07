#!/usr/bin/env node
/**
 * Makes every icon and the social share image from one drawing (run: pnpm icons, then commit the files):
 *   public/icon.svg, favicon.ico (16/32/48), apple-icon.png (180), icons/icon-192|512|maskable-512.png, og-image.png
 * Text in og-image uses system fonts (Segoe UI / Nirmala UI on Windows), so run it on the PC, not in CI.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PUB = path.join(ROOT, "public");

const BRAND = {
  accent: "#16A34A",
  soft: "#ECFDF3",
  name: ["Audio ", "Translator", ""],
  title: "Any audio & video",
  title2: "into English text & voice",
  sub: "20 languages · Line by line with times · Subtitles · English voice · Free",
  domain: "audiotranslator.codelove.in",
  lines: [
    ["00:00", "नमस्ते दोस्तों, कैसे हो?", "Hi friends, how are you?"],
    ["00:03", "Hoy les comparto un truco.", "Today I'm sharing a trick with you."],
    ["00:07", "இது ரொம்ப easy-ஆ இருக்கும்.", "It's going to be really easy."],
  ],
};

// The mark: three sound bars next to an "A" (any language in, English out).
const glyph = (fill = "#fff") => `
  <rect x="11" y="25" width="5" height="14" rx="2.5" fill="${fill}"/>
  <rect x="19.5" y="18" width="5" height="28" rx="2.5" fill="${fill}"/>
  <rect x="28" y="27" width="5" height="10" rx="2.5" fill="${fill}"/>
  <path d="M37 44 L45 20 L53 44 M40.2 35.5 H49.8" fill="none" stroke="${fill}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;

const iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="${BRAND.accent}"/>${glyph()}</svg>`;
const maskableSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="${BRAND.accent}"/><g transform="translate(9.6 9.6) scale(.7)">${glyph()}</g></svg>`;

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const ogSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <pattern id="g" width="48" height="48" patternUnits="userSpaceOnUse"><path d="M48 0H0V48" fill="none" stroke="#EEEEF1" stroke-width="1"/></pattern>
    <radialGradient id="fade" cx="50%" cy="0%" r="80%"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff"/></radialGradient>
    <filter id="sh" x="-10%" y="-10%" width="120%" height="140%"><feDropShadow dx="0" dy="18" stdDeviation="22" flood-color="#0b0b0c" flood-opacity=".12"/></filter>
  </defs>
  <rect width="1200" height="630" fill="#fff"/>
  <rect width="1200" height="630" fill="url(#g)"/>
  <rect width="1200" height="630" fill="url(#fade)"/>
  <g transform="translate(72 70)">
    <svg width="64" height="64" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="${BRAND.accent}"/>${glyph()}</svg>
    <text x="84" y="44" font-family="Segoe UI, Arial, sans-serif" font-size="34" font-weight="800" fill="#0b0b0c">${esc(BRAND.name[0])}<tspan fill="${BRAND.accent}">${esc(BRAND.name[1])}</tspan>${esc(BRAND.name[2])}</text>
  </g>
  <text x="72" y="240" font-family="Segoe UI, Arial, sans-serif" font-size="58" font-weight="800" fill="#0b0b0c" letter-spacing="-1.5">${esc(BRAND.title)}</text>
  <text x="72" y="310" font-family="Segoe UI, Arial, sans-serif" font-size="58" font-weight="800" fill="${BRAND.accent}" letter-spacing="-1.5">${esc(BRAND.title2)}</text>
  <text x="72" y="368" font-family="Segoe UI, Arial, sans-serif" font-size="25" font-weight="500" fill="#55565c">${esc(BRAND.sub)}</text>
  <g transform="translate(72 412)" filter="url(#sh)">
    <rect width="1056" height="168" rx="24" fill="#fff" stroke="#EBEBED"/>
    ${BRAND.lines
      .map(
        ([t, text, en], i) => `
    <g transform="translate(24 ${22 + i * 46})">
      ${i === 1 ? `<rect x="-10" y="-4" width="1028" height="40" rx="12" fill="${BRAND.soft}"/><rect x="-10" y="4" width="4" height="24" rx="2" fill="${BRAND.accent}"/>` : ""}
      <text x="8" y="24" font-family="Consolas, monospace" font-size="20" font-weight="700" fill="${i === 1 ? BRAND.accent : "#8a8b91"}">${t}</text>
      <text x="96" y="24" font-family="Nirmala UI, Segoe UI, Arial, sans-serif" font-size="21" font-weight="500" fill="#55565c">${esc(text)}</text>
      <path d="M612 13 h22 m-7 -7 l7 7 l-7 7" fill="none" stroke="${BRAND.accent}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
      <text x="658" y="24" font-family="Segoe UI, Arial, sans-serif" font-size="23" font-weight="600" fill="#0b0b0c">${esc(en)}</text>
    </g>`,
      )
      .join("")}
  </g>
  <text x="1128" y="98" text-anchor="end" font-family="Segoe UI, Arial, sans-serif" font-size="22" font-weight="600" fill="#8a8b91">${BRAND.domain}</text>
</svg>`;

function ico(pngs) {
  const head = Buffer.alloc(6 + pngs.length * 16);
  head.writeUInt16LE(0, 0);
  head.writeUInt16LE(1, 2);
  head.writeUInt16LE(pngs.length, 4);
  let offset = head.length;
  pngs.forEach(({ size, buf }, i) => {
    const o = 6 + i * 16;
    head.writeUInt8(size >= 256 ? 0 : size, o);
    head.writeUInt8(size >= 256 ? 0 : size, o + 1);
    head.writeUInt8(0, o + 2);
    head.writeUInt8(0, o + 3);
    head.writeUInt16LE(1, o + 4);
    head.writeUInt16LE(32, o + 6);
    head.writeUInt32LE(buf.length, o + 8);
    head.writeUInt32LE(offset, o + 12);
    offset += buf.length;
  });
  return Buffer.concat([head, ...pngs.map((p) => p.buf)]);
}

const png = (svg, size) => sharp(Buffer.from(svg), { density: 384 }).resize(size, size).png({ compressionLevel: 9 }).toBuffer();

fs.mkdirSync(path.join(PUB, "icons"), { recursive: true });
fs.writeFileSync(path.join(PUB, "icon.svg"), iconSvg);
fs.writeFileSync(path.join(PUB, "favicon.ico"), ico(await Promise.all([16, 32, 48].map(async (size) => ({ size, buf: await png(iconSvg, size) })))));
fs.writeFileSync(path.join(PUB, "apple-icon.png"), await sharp(Buffer.from(maskableSvg), { density: 384 }).resize(180, 180).png().toBuffer());
fs.writeFileSync(path.join(PUB, "icons", "icon-192.png"), await png(iconSvg, 192));
fs.writeFileSync(path.join(PUB, "icons", "icon-512.png"), await png(iconSvg, 512));
fs.writeFileSync(path.join(PUB, "icons", "icon-maskable-512.png"), await png(maskableSvg, 512));
fs.writeFileSync(path.join(PUB, "og-image.png"), await sharp(Buffer.from(ogSvg)).png({ compressionLevel: 9 }).toBuffer());
console.log("icons: done");
