/**
 * HotGraphic DISC — Executive Server-Side PDF Generator
 * Uses headless Chromium (local Chrome/Edge on Windows/Mac, @sparticuz/chromium on Render Linux)
 * to output a ready-to-download, vector-sharp A4 PDF with:
 *  - Full-bleed geometric abstract Cover Page (Page 1, zero margins/borders)
 *  - Real Executive Table of Contents with clickable PDF links & 100% EXACT dynamic page numbers
 *  - Unified typography across every section & table (zero random font shrink / empty voids)
 *  - Zero browser URL/date artifacts; clean branded running header & page numbers
 */

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import puppeteer from "puppeteer-core";
import QRCode from "qrcode";

const __pdfDirname = path.dirname(fileURLToPath(import.meta.url));
let CACHED_EMBEDDED_FONT_CSS = null;

/**
 * Official HotGraphic Brand Fonts (@font-face)
 * - Web (/sample): fast cached /fonts/*.ttf URLs
 * - Headless Chromium PDF (page.setContent): cached inline base64 data URIs (100% offline/sandbox-safe)
 */
function getBrandFontFaceCss(embedFonts = false) {
  if (!embedFonts) {
    return `
    @font-face { font-family: "Janna LT"; src: url("/fonts/Janna-LT-Regular.ttf") format("truetype"); font-weight: 400 600; font-style: normal; font-display: swap; }
    @font-face { font-family: "Janna LT"; src: url("/fonts/Janna-LT-Bold.ttf") format("truetype"); font-weight: 700 800; font-style: normal; font-display: swap; }
    @font-face { font-family: "Basic Sans"; src: url("/fonts/Basic-Sans-Regular.ttf") format("truetype"); font-weight: 400 600; font-style: normal; font-display: swap; }
    @font-face { font-family: "Basic Sans Heavy"; src: url("/fonts/Basic-Sans-Heavy.ttf") format("truetype"); font-weight: 700 900; font-style: normal; font-display: swap; }`;
  }
  if (CACHED_EMBEDDED_FONT_CSS !== null) return CACHED_EMBEDDED_FONT_CSS;
  const fontsDir = path.join(__pdfDirname, "public", "fonts");
  const defs = [
    { family: "Janna LT", file: "Janna-LT-Regular.ttf", weight: "400 600" },
    { family: "Janna LT", file: "Janna-LT-Bold.ttf", weight: "700 800" },
    { family: "Basic Sans", file: "Basic-Sans-Regular.ttf", weight: "400 600" },
    { family: "Basic Sans Heavy", file: "Basic-Sans-Heavy.ttf", weight: "700 900" }
  ];
  const rules = [];
  for (const d of defs) {
    try {
      const fullPath = path.join(fontsDir, d.file);
      if (fs.existsSync(fullPath)) {
        const b64 = fs.readFileSync(fullPath).toString("base64");
        rules.push(`@font-face { font-family: "${d.family}"; src: url("data:font/ttf;base64,${b64}") format("truetype"); font-weight: ${d.weight}; font-style: normal; font-display: block; }`);
      }
    } catch {
      // Non-fatal fallback to system/Google fonts
    }
  }
  CACHED_EMBEDDED_FONT_CSS = rules.join("\n");
  return CACHED_EMBEDDED_FONT_CSS;
}

function esc(s) {
  return String(s || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function asList(v) {
  if (Array.isArray(v)) return v.filter((x) => x !== null && x !== undefined && String(x).trim() !== "");
  if (typeof v === "string" && v.trim()) {
    return v
      .split(/\r?\n|•/)
      .map((s) => s.replace(/^[-*•\s]+/, "").trim())
      .filter(Boolean);
  }
  return [];
}

/**
 * Circular 4-Arc DISC Wheel Emblem SVG (Whole-circle brand mark — zero Windows-square look)
 */
function buildCircularLogoSvg(size = 30) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" width="${size}" height="${size}" style="display:block;flex-shrink:0;" aria-hidden="true">
    <path d="M 6.08 18.54 A 14 14 0 0 1 18.54 6.08" fill="none" stroke="#2563EB" stroke-width="5.6" stroke-linecap="round"/>
    <path d="M 21.46 6.08 A 14 14 0 0 1 33.92 18.54" fill="none" stroke="#DC2626" stroke-width="5.6" stroke-linecap="round"/>
    <path d="M 33.92 21.46 A 14 14 0 0 1 21.46 33.92" fill="none" stroke="#CA8A04" stroke-width="5.6" stroke-linecap="round"/>
    <path d="M 18.54 33.92 A 14 14 0 0 1 6.08 21.46" fill="none" stroke="#16A34A" stroke-width="5.6" stroke-linecap="round"/>
    <circle cx="20" cy="20" r="5.2" fill="#393747"/>
    <circle cx="20" cy="20" r="2.3" fill="#F26F24"/>
  </svg>`;
}

/**
 * Generate a 100% real, scannable crisp vector SVG QR Code offline (works on print & screen)
 */
function buildRealQrSvg(url, darkColor = "#393747") {
  const qr = QRCode.create(String(url), { errorCorrectionLevel: "M" });
  const size = qr.modules.size;
  const data = qr.modules.data;
  const margin = 3;
  const total = size + margin * 2;
  let paths = "";
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (data[r * size + c]) {
        paths += `M${c + margin},${r + margin}h1v1h-1z`;
      }
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" width="114" height="114" shape-rendering="crispEdges" style="display:block;margin:0 auto;border:1.5px solid #D1D1D1;border-radius:10px;background:#FFFFFF;" role="img" aria-label="QR Code for ${esc(url)}">
    <rect width="${total}" height="${total}" fill="#FFFFFF"/>
    <path d="${paths}" fill="${darkColor}"/>
  </svg>`;
}

/**
 * Locate Chromium binary cleanly across Windows, macOS, and Linux (Render Free Tier)
 */
async function resolveBrowserLaunchOptions() {
  const envPath = process.env.CHROME_EXECUTABLE_PATH || process.env.PUPPETEER_EXECUTABLE_PATH;
  if (envPath && fs.existsSync(envPath)) {
    return {
      executablePath: envPath,
      headless: true,
      args: ["--no-sandbox", "--disable-setuid-sandbox", "--disable-dev-shm-usage", "--disable-gpu", "--font-render-hinting=none"]
    };
  }

  const localCandidates = [
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    "/usr/bin/google-chrome",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
  ];
  for (const p of localCandidates) {
    if (fs.existsSync(p)) {
      return {
        executablePath: p,
        headless: true,
        args: ["--no-sandbox", "--disable-setuid-sandbox", "--disable-dev-shm-usage", "--disable-gpu", "--font-render-hinting=none"]
      };
    }
  }

  // Linux / Render Free Tier fallback via @sparticuz/chromium (512MB RAM optimized!)
  const chromiumMod = await import("@sparticuz/chromium");
  const chromium = chromiumMod.default || chromiumMod;
  chromium.setGraphicsMode = false;
  const executablePath = await chromium.executablePath();
  return {
    executablePath,
    headless: "shell",
    args: [...(chromium.args || []), "--no-sandbox", "--disable-setuid-sandbox", "--disable-dev-shm-usage", "--font-render-hinting=none"]
  };
}

/**
 * Extract 1-based page numbers for every HTML id anchor directly from Chromium's generated PDF bytes.
 * Chromium writes uncompressed PDF object dictionaries for /Pages (/Kids [...]) and /Names (/Dests).
 */
export function extractNamedDestPages(pdfBuffer) {
  const raw = Buffer.isBuffer(pdfBuffer) ? pdfBuffer.toString("latin1") : String(pdfBuffer);

  // 1. Parse all indirect objects (num 0 obj ... endobj) — headers only (ignore binary streams)
  const objHeaders = new Map();
  const objRe = /(\d+)\s+0\s+obj\b([\s\S]*?)endobj/g;
  let m;
  while ((m = objRe.exec(raw)) !== null) {
    const id = Number(m[1]);
    let body = m[2];
    const streamIdx = body.indexOf("stream");
    if (streamIdx !== -1) body = body.slice(0, streamIdx);
    objHeaders.set(id, body);
  }

  // 2. Build ordered list of Page object IDs by traversing /Type /Pages tree
  const pageOrder = [];
  let rootPagesId = null;
  for (const [id, body] of objHeaders.entries()) {
    if (/\/Type\s*\/Pages\b/.test(body) && !/\/Parent\s+\d+\s+0\s+R/.test(body)) {
      rootPagesId = id;
      break;
    }
  }
  function walkPages(nodeId) {
    const body = objHeaders.get(nodeId);
    if (!body) return;
    if (/\/Type\s*\/Page\b(?!s)/.test(body)) {
      pageOrder.push(nodeId);
      return;
    }
    const kidsMatch = body.match(/\/Kids\s*\[([^\]]+)\]/);
    if (!kidsMatch) return;
    const refs = [...kidsMatch[1].matchAll(/(\d+)\s+0\s+R/g)].map((r) => Number(r[1]));
    for (const ref of refs) walkPages(ref);
  }
  if (rootPagesId !== null) walkPages(rootPagesId);

  const pageNumByObj = new Map();
  pageOrder.forEach((objId, idx) => pageNumByObj.set(objId, idx + 1));

  // 3. Extract named destinations from /Dests dictionaries (/anchor [ <pageObj> 0 R ... ]) or /Names arrays
  const destPages = {};
  for (const body of objHeaders.values()) {
    // Pattern A (Chromium Skia /Dests dict): /anchorName [ <pageObj> 0 R /XYZ ... ]
    const nameDictRe = /\/([A-Za-z0-9_.:-]+)\s*\[\s*(\d+)\s+0\s+R\b/g;
    let dm;
    while ((dm = nameDictRe.exec(body)) !== null) {
      const name = dm[1];
      if (name === "Kids" || name === "Annots") continue;
      const pg = pageNumByObj.get(Number(dm[2]));
      if (pg) destPages[name] = pg;
    }
    // Pattern B (/Names string tree): (anchorName) [ <pageObj> 0 R /XYZ ... ]
    const directRe = /\(([^()]+)\)\s*\[\s*(\d+)\s+0\s+R\b/g;
    while ((dm = directRe.exec(body)) !== null) {
      const name = dm[1];
      const pg = pageNumByObj.get(Number(dm[2]));
      if (pg) destPages[name] = pg;
    }
    // Pattern C: (anchorName) <destObj> 0 R
    const indirectRe = /\(([^()]+)\)\s+(\d+)\s+0\s+R\b/g;
    while ((dm = indirectRe.exec(body)) !== null) {
      const name = dm[1];
      if (destPages[name]) continue;
      const targetBody = objHeaders.get(Number(dm[2])) || "";
      const pRef = targetBody.match(/\[\s*(\d+)\s+0\s+R\b/);
      if (pRef) {
        const pg = pageNumByObj.get(Number(pRef[1]));
        if (pg) destPages[name] = pg;
      }
    }
  }

  return { totalPages: pageOrder.length, destPages };
}

/**
 * Print-Friendly Light-Theme Geometric Abstract Executive Cover SVG Backdrop (Page 1 — A4 794x1123)
 * Crisp white lower paper canvas (~65% white for easy printing) with modern layered navy/cobalt/orange geometric wave header & footer.
 */
function buildGeometricCoverBackdropSvg() {
  return `
  <svg class="cover-bg-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 794 1123" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="covLightBg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#FFFFFF"/>
        <stop offset="100%" stop-color="#F8F8F8"/>
      </linearGradient>
      <linearGradient id="covTopWave" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#2D2B38"/>
        <stop offset="55%" stop-color="#393747"/>
        <stop offset="100%" stop-color="#49465A"/>
      </linearGradient>
      <linearGradient id="covTopFacet" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.14"/>
        <stop offset="100%" stop-color="#393747" stop-opacity="0.04"/>
      </linearGradient>
      <linearGradient id="covOrangeArc" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#F26F24"/>
        <stop offset="100%" stop-color="#F26F24" stop-opacity="0.78"/>
      </linearGradient>
    </defs>

    <!-- Print-Friendly Pure White Main Canvas (~60% Light Balance) -->
    <rect width="794" height="1123" fill="url(#covLightBg)"/>

    <!-- Subtle Architectural Watermark Geometry on White Paper (Low-Ink Executive Texture) -->
    <g opacity="0.6">
      <polygon points="0,420 260,560 0,740" fill="#F2F2F2"/>
      <polygon points="794,500 540,660 794,850" fill="#F8F8F8"/>
      <circle cx="135" cy="645" r="155" fill="none" stroke="#D1D1D1" stroke-width="1.2"/>
      <circle cx="135" cy="645" r="105" fill="none" stroke="#D1D1D1" stroke-width="1" stroke-dasharray="4,5"/>
      <circle cx="135" cy="645" r="56" fill="none" stroke="#F26F24" stroke-width="1.2" opacity="0.45"/>
    </g>

    <!-- Upper Geometric Abstract Sweeping Header Wave (~40% HotGraphic Charcoal-Purple Dark Balance) -->
    <path d="M0,0 L794,0 L794,395 C580,475 300,330 0,435 Z" fill="url(#covTopWave)"/>
    <polygon points="340,0 794,0 794,340 485,205" fill="url(#covTopFacet)"/>
    <polygon points="0,0 290,0 165,245 0,165" fill="#FFFFFF" opacity="0.06"/>
    <!-- Pure White Separation Gap + Sweeping HotGraphic Orange & Light Gray Ribbons Under Header Wave -->
    <path d="M0,448 C300,343 580,490 794,408" fill="none" stroke="url(#covOrangeArc)" stroke-width="5"/>
    <path d="M0,460 C305,356 585,502 794,422" fill="none" stroke="#D1D1D1" stroke-width="2" opacity="0.85"/>

    <!-- Top Edge 4-Color Refined DISC Precision Accent Stripe -->
    <rect x="0" y="0" width="198.5" height="9" fill="#2563EB"/>
    <rect x="198.5" y="0" width="198.5" height="9" fill="#DC2626"/>
    <rect x="397" y="0" width="198.5" height="9" fill="#CA8A04"/>
    <rect x="595.5" y="0" width="198.5" height="9" fill="#16A34A"/>

    <!-- Minimal Bottom Geometric Accent Wave (Low Ink) -->
    <path d="M0,1065 C220,1020 530,1095 794,1045 L794,1123 L0,1123 Z" fill="#F2F2F2"/>
    <path d="M0,1072 C220,1028 530,1102 794,1052" fill="none" stroke="#D1D1D1" stroke-width="1.5"/>
    <rect x="0" y="1115" width="794" height="8" fill="#F26F24"/>
  </svg>`;
}

function renderCommBlock(k, g, ar) {
  if (!g) return "";
  return `
    <div class="comm-block">
      <h3>${esc(ar ? g.arTitle : g.enTitle)}</h3>
      <table class="disc-tbl">
        <thead>
          <tr>
            <th class="th-${k}" style="width:42%;">${ar ? "خصائص هذا النمط" : `${k} Characteristics`}</th>
            <th class="th-${k}" style="width:58%;">${ar ? "لذلك عليك أن تفعل..." : "So You Should..."}</th>
          </tr>
        </thead>
        <tbody>
          ${(g.rows || []).map((row) => `<tr><td>${esc(ar ? row.cAr : row.cEn)}</td><td>${esc(ar ? row.aAr : row.aEn)}</td></tr>`).join("")}
        </tbody>
      </table>
    </div>`;
}

function renderFullWordSketchTable(title, segments, matrix, ar, sectionHeadingHtml = "") {
  if (!matrix || !matrix.levels) return "";
  const h = matrix.headerRows;
  const colors = { D: "#DC2626", I: "#CA8A04", S: "#16A34A", C: "#2563EB" };
  const colHeads = [
    { k: "D", lbl: ar ? "D · الحازم (المشكلات)" : "D · Dominance (Problems)" },
    { k: "I", lbl: ar ? "I · المؤثر (الأشخاص)" : "I · Influence (People)" },
    { k: "S", lbl: ar ? "S · الثابت (الوتيرة)" : "S · Steadiness (Pace)" },
    { k: "C", lbl: ar ? "C · الدقيق (الإجراءات)" : "C · Conscientious (Procedures)" }
  ];
  return `
    <div class="ws-page">
      ${sectionHeadingHtml}
      <h3 style="margin:4px 0 6px;">${esc(title)}</h3>
      <table class="disc-tbl">
        <thead>
          <tr>
            <th class="th-navy" style="width:12%;">${ar ? "المستوى" : "Level"}</th>
            ${colHeads.map((c) => `<th class="th-${c.k}" style="width:22%;">${esc(c.lbl)}</th>`).join("")}
          </tr>
        </thead>
        <tbody>
          ${["focus", "needs", "emotions", "fears"]
            .map(
              (rowKey) => `
            <tr style="background:#F8F8F8;">
              <td><strong>${esc(h[rowKey].label)}</strong></td>
              <td>${esc(h[rowKey].D)}</td>
              <td>${esc(h[rowKey].I)}</td>
              <td>${esc(h[rowKey].S)}</td>
              <td>${esc(h[rowKey].C)}</td>
            </tr>`
            )
            .join("")}
          ${matrix.levels
            .map(
              (row) => `
            <tr>
              <td style="text-align:center;font-weight:900;background:#F8F8F8;">${row.level}</td>
              ${["D", "I", "S", "C"]
                .map((k) => {
                  const isHit = Number(segments[k]) === Number(row.level);
                  return `<td class="ws-cell ${isHit ? "hit-" + k : ""}">
                    ${isHit ? `<span class="ws-badge" style="background:${colors[k]};">★ ${ar ? "مستواك" : "Your Level"} (${row.level})</span><br>` : ""}
                    ${(row[k] || []).map((w) => esc(w)).join("<br>")}
                  </td>`;
                })
                .join("")}
            </tr>`
            )
            .join("")}
        </tbody>
      </table>
    </div>`;
}

function renderModifyBlock(guide, ar) {
  if (!guide?.cols) return "";
  return `
    <div class="modify-block">
      <h3>${esc(ar ? guide.arTitle : guide.enTitle)}</h3>
      <table class="disc-tbl">
        <thead>
          <tr>
            ${["D", "I", "S", "C"].map((k) => `<th class="th-${k}" style="width:25%;">${esc(ar ? guide.cols[k].arHead : guide.cols[k].enHead)}</th>`).join("")}
          </tr>
        </thead>
        <tbody>
          <tr>
            ${["D", "I", "S", "C"]
              .map(
                (k) =>
                  `<td><ul style="margin:0;padding-inline-start:15px;">${(ar ? guide.cols[k].ar : guide.cols[k].en)
                    .map((x) => `<li>${esc(x)}</li>`)
                    .join("")}</ul></td>`
              )
              .join("")}
          </tr>
        </tbody>
      </table>
    </div>`;
}

function sharedPdfCss(ar, headerLabel = "", { embedFonts = false } = {}) {
  const safeHdr = String(headerLabel || "HotGraphic DISC").replace(/\\/g, "\\\\").replace(/"/g, '\\"');
  const hdrRight = ar ? "التقرير التنفيذي المعتمد لتحليل الأنماط السلوكية" : "Executive Behavioral Styles Profile";
  const pgPrefix = ar ? "صفحة " : "Page ";
  const bodyFont = ar
    ? '"Janna LT", "Tajawal", "Cairo", "Segoe UI", Tahoma, sans-serif'
    : '"Basic Sans", "Inter", "Segoe UI", Arial, sans-serif';
  const headFont = ar
    ? '"Janna LT", "Cairo", "Tajawal", Tahoma, sans-serif'
    : '"Basic Sans Heavy", "Basic Sans", "Plus Jakarta Sans", "Inter", sans-serif';
  return `
    ${getBrandFontFaceCss(embedFonts)}
    @page {
      size: A4 portrait;
      margin: 16mm 13mm 16mm 13mm;
      @top-left {
        content: "${ar ? hdrRight : safeHdr}";
        font-family: ${bodyFont};
        font-size: 7.5pt;
        font-weight: ${ar ? "500" : "700"};
        color: ${ar ? "#737373" : "#393747"};
        border-bottom: 0.5pt solid #D1D1D1;
        margin-bottom: 4mm;
        padding-bottom: 2mm;
        vertical-align: bottom;
      }
      @top-right {
        content: "${ar ? safeHdr : hdrRight}";
        font-family: ${bodyFont};
        font-size: 7.5pt;
        font-weight: ${ar ? "700" : "500"};
        color: ${ar ? "#393747" : "#737373"};
        border-bottom: 0.5pt solid #D1D1D1;
        margin-bottom: 4mm;
        padding-bottom: 2mm;
        vertical-align: bottom;
      }
      @bottom-left {
        content: ${ar ? `"${pgPrefix}" counter(page) " / " counter(pages)` : '"disc.hotgraphicksa.com · HotGraphic"'};
        font-family: ${bodyFont};
        font-size: 7.5pt;
        font-weight: ${ar ? "700" : "500"};
        color: ${ar ? "#393747" : "#737373"};
        border-top: 0.5pt solid #D1D1D1;
        margin-top: 4mm;
        padding-top: 2mm;
        vertical-align: top;
      }
      @bottom-right {
        content: ${ar ? '"disc.hotgraphicksa.com · HotGraphic"' : `"${pgPrefix}" counter(page) " / " counter(pages)`};
        font-family: ${bodyFont};
        font-size: 7.5pt;
        font-weight: ${ar ? "500" : "700"};
        color: ${ar ? "#737373" : "#393747"};
        border-top: 0.5pt solid #D1D1D1;
        margin-top: 4mm;
        padding-top: 2mm;
        vertical-align: top;
      }
    }
    @page :first {
      margin: 0;
      @top-left { content: none; border: none; }
      @top-right { content: none; border: none; }
      @bottom-left { content: none; border: none; }
      @bottom-right { content: none; border: none; }
    }
    * {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    html, body {
      margin: 0;
      padding: 0;
      background: #FFFFFF;
      color: #393747;
      font-family: ${bodyFont};
      font-size: 9.8pt;
      line-height: 1.58;
    }
    h1, h2, h3, h4, .cover-title, .cover-recipient, .cover-brand, .part-banner h2, .sec-h {
      font-family: ${headFont};
    }
    p { margin: 0 0 7px; }
    ul, ol { margin: 4px 0 6px; padding-inline-start: 18px; }
    li { margin-bottom: 3px; }
    h3 { font-size: 10.6pt; font-weight: 800; color: #393747; margin: 10px 0 5px; break-after: avoid; page-break-after: avoid; }

    /* ===== PRINT-FRIENDLY LIGHT-THEME EXECUTIVE COVER PAGE (PAGE 1) ===== */
    .cover-page {
      position: relative;
      width: 210mm;
      height: 297mm;
      overflow: hidden;
      color: #393747;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      padding: 16mm 18mm 20mm 18mm;
      break-after: page;
      page-break-after: always;
    }
    .cover-bg-svg {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      z-index: 0;
    }
    .cover-layer {
      position: relative;
      z-index: 2;
    }
    .cover-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      color: #FFFFFF;
      border-bottom: 1px solid rgba(255,255,255,0.2);
      padding-bottom: 11px;
    }
    .cover-brand {
      display: flex;
      align-items: center;
      gap: 11px;
      font-weight: 800;
      font-size: 14.5pt;
      letter-spacing: 0.3px;
      color: #FFFFFF;
    }
    .disc-dots {
      display: inline-grid;
      grid-template-columns: 1fr 1fr;
      gap: 3px;
      width: 28px;
      height: 28px;
    }
    .disc-dots span { border-radius: 4px; }
    .cover-domain {
      font-size: 9.2pt;
      color: #D1D1D1;
      font-weight: 600;
      direction: ltr;
    }
    .cover-center {
      margin-top: 11mm;
      color: #FFFFFF;
    }
    .cover-accent-rule {
      width: 58px;
      height: 4.5px;
      background: #F26F24;
      border-radius: 3px;
      margin-bottom: 12px;
    }
    .cover-kicker {
      color: #D1D1D1;
      font-size: 10.5pt;
      font-weight: 800;
      letter-spacing: 0.4px;
      margin-bottom: 6px;
    }
    .cover-title {
      font-size: 36pt;
      font-weight: 900;
      line-height: 1.08;
      margin: 0 0 10px;
      color: #FFFFFF;
      letter-spacing: -0.5px;
    }
    .cover-subtitle {
      font-size: 11.2pt;
      color: #D1D1D1;
      max-width: 158mm;
      line-height: 1.6;
      margin: 0;
    }
    .cover-bottom {
      margin-top: auto;
      margin-bottom: 18mm;
      padding: 20px 24px;
      background: rgba(255,255,255,0.95);
      border-inline-start: 6px solid #F26F24;
      border-top: 1px solid #D1D1D1;
      border-bottom: 1px solid #D1D1D1;
      border-inline-end: 1px solid #D1D1D1;
      border-radius: 12px;
    }
    .cover-prepared {
      font-size: 9.2pt;
      color: #F26F24;
      font-weight: 800;
      letter-spacing: 0.5px;
      text-transform: uppercase;
    }
    .cover-recipient {
      font-size: 28pt;
      font-weight: 900;
      margin: 4px 0 14px;
      color: #393747;
      line-height: 1.2;
    }
    .cover-meta-row {
      display: grid;
      grid-template-columns: 1.4fr 1fr 0.85fr;
      gap: 14px;
      padding: 12px 0;
      border-top: 1px solid #D1D1D1;
      border-bottom: 1px solid #D1D1D1;
      font-size: 9.8pt;
      color: #393747;
    }
    .cover-meta-lbl {
      display: block;
      font-size: 8.2pt;
      color: #737373;
      margin-bottom: 2px;
    }
    .cover-scores-strip {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-top: 13px;
      font-size: 8.8pt;
      color: #737373;
      direction: ltr;
    }
    .score-pill {
      display: inline-block;
      padding: 2px 8px;
      border-radius: 999px;
      font-weight: 800;
      color: #FFFFFF;
      font-size: 8.2pt;
      margin-inline-end: 4px;
    }

    /* ===== EXECUTIVE TABLE OF CONTENTS (PAGE 2) ===== */
    .toc-page {
      break-after: page;
      page-break-after: always;
    }
    .exec-summary-strip {
      background: #F8F8F8;
      border: 1px solid #D1D1D1;
      border-inline-start: 5px solid #F26F24;
      border-radius: 10px;
      padding: 9px 13px;
      margin-bottom: 10px;
      font-size: 9.2pt;
      line-height: 1.5;
    }
    .exec-summary-strip h1 {
      margin: 2px 0 4px;
      font-size: 13pt;
      color: #393747;
    }
    .toc-title-bar {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      border-bottom: 2.5px solid #393747;
      padding-bottom: 4px;
      margin-bottom: 7px;
    }
    .toc-title-bar h2 {
      margin: 0;
      font-size: 13.5pt;
      color: #393747;
    }
    .toc-part-row {
      display: flex;
      align-items: baseline;
      text-decoration: none;
      color: #393747;
      font-weight: 800;
      font-size: 9.8pt;
      background: #F8F8F8;
      border-inline-start: 4px solid #F26F24;
      padding: 4px 10px;
      margin: 6px 0 2px;
      border-radius: 5px;
    }
    .toc-row {
      display: flex;
      align-items: baseline;
      text-decoration: none;
      color: #393747;
      font-size: 9.1pt;
      font-weight: 600;
      padding: 2.2px 10px 2.2px 6px;
    }
    .toc-dots {
      flex: 1;
      border-bottom: 1.5px dotted #D1D1D1;
      margin: 0 9px;
      transform: translateY(-3px);
    }
    .toc-pg {
      font-weight: 800;
      color: #393747;
      min-width: 24px;
      text-align: center;
      font-variant-numeric: tabular-nums;
      direction: ltr;
    }
    .toc-part-row .toc-pg { color: #F26F24; }

    /* ===== PART BANNERS & SECTION HEADINGS ===== */
    .part-banner {
      background: linear-gradient(135deg, #2D2B38, #393747);
      color: #FFFFFF;
      border-inline-start: 6px solid #F26F24;
      border-radius: 10px;
      padding: 11px 16px;
      margin: 0 0 12px;
      break-before: page;
      page-break-before: always;
      break-inside: avoid !important;
      page-break-inside: avoid !important;
      break-after: avoid;
      page-break-after: avoid;
    }
    .part-banner small {
      display: block;
      color: #D1D1D1;
      font-weight: 800;
      font-size: 8.2pt;
      letter-spacing: 0.6px;
      text-transform: uppercase;
    }
    .part-banner h2 {
      margin: 2px 0 0;
      font-size: 14pt;
      color: #FFFFFF;
      line-height: 1.3;
    }
    .sec-h {
      font-size: 12pt;
      font-weight: 800;
      color: #393747;
      border-bottom: 2px solid #D1D1D1;
      padding-bottom: 4px;
      margin: 14px 0 8px;
      break-after: avoid;
      page-break-after: avoid;
    }
    .sec-h-first { margin-top: 2px; }

    /* ===== UNIFIED TABLES (8.8pt EVERYWHERE — ZERO FONT SHRINK JUMPS!) ===== */
    table.disc-tbl {
      width: 100%;
      border-collapse: collapse;
      font-size: 8.8pt;
      line-height: 1.42;
      background: #FFFFFF;
      border: 1px solid #D1D1D1;
      margin: 4px 0 10px;
    }
    table.disc-tbl th, table.disc-tbl td {
      border: 1px solid #D1D1D1;
      padding: 5px 7px;
      vertical-align: top;
    }
    table.disc-tbl thead th {
      color: #FFFFFF;
      font-weight: 800;
      text-align: center;
      font-size: 8.8pt;
    }
    table.disc-tbl tbody tr:nth-child(even) { background: #F8F8F8; }
    table.disc-tbl tr { break-inside: avoid; page-break-inside: avoid; }
    table.disc-tbl-compact { font-size: 8.4pt; line-height: 1.32; margin: 3px 0 6px; }
    table.disc-tbl-compact th, table.disc-tbl-compact td { padding: 3.4px 6px; }
    .desc-cols { display: grid; grid-template-columns: 1fr 1fr; gap: 1px 6px; font-size: 8.4pt; line-height: 1.34; }
    .th-D { background: #DC2626 !important; color: #FFFFFF !important; }
    .th-I { background: #CA8A04 !important; color: #FFFFFF !important; }
    .th-S { background: #16A34A !important; color: #FFFFFF !important; }
    .th-C { background: #2563EB !important; color: #FFFFFF !important; }
    .th-navy { background: #393747 !important; color: #FFFFFF !important; }

    .ws-cell { font-size: 8.6pt; line-height: 1.4; color: #737373; }
    .ws-cell.hit-D { background: #FEF2F2 !important; border: 2px solid #DC2626 !important; color: #393747 !important; font-weight: 800; }
    .ws-cell.hit-I { background: #FEFCE8 !important; border: 2px solid #CA8A04 !important; color: #393747 !important; font-weight: 800; }
    .ws-cell.hit-S { background: #F0FDF4 !important; border: 2px solid #16A34A !important; color: #393747 !important; font-weight: 800; }
    .ws-cell.hit-C { background: #EFF6FF !important; border: 2px solid #2563EB !important; color: #393747 !important; font-weight: 800; }
    .ws-badge { display: inline-block; font-size: 7.4pt; padding: 1px 6px; border-radius: 999px; color: #FFFFFF; margin-bottom: 2px; }
    .ws-page { break-before: page; page-break-before: always; break-inside: avoid; page-break-inside: avoid; }

    /* ===== BOXES, GRIDS & VISUAL DASHBOARD ===== */
    .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
    .grid-3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 10px; }
    .box {
      background: #F8F8F8;
      border: 1px solid #D1D1D1;
      border-radius: 10px;
      padding: 10px 13px;
      margin-bottom: 8px;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .box-do { background: #F0FDF4; border-color: #BBF7D0; }
    .box-dont { background: #FEF2F2; border-color: #FECACA; }
    .box-warn { background: #FEFCE8; border-color: #CA8A04; }
    .action-card {
      background: #FFFFFF;
      border: 1px solid #D1D1D1;
      border-inline-start: 5px solid #F26F24;
      border-radius: 10px;
      padding: 7.5px 12px;
      margin-bottom: 6.5px;
      font-size: 9.3pt;
      line-height: 1.46;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .sec-block {
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .compact-grid .box {
      padding: 8px 11px;
      margin-bottom: 6px;
      font-size: 9.1pt;
      line-height: 1.45;
    }
    .compact-grid ul { margin: 3px 0 2px; }
    .compact-grid li { margin-bottom: 2px; }
    .overview-compact { font-size: 9.15pt; line-height: 1.46; }
    .overview-compact .box { padding: 8px 12px; margin-bottom: 7px; }
    .overview-compact p { margin-bottom: 4.5px; }
    .overview-compact ul { margin: 4px 0 2px; }
    .overview-compact li { margin-bottom: 2px; }
    .org-value-grid .box {
      padding: 13px 14px;
      line-height: 1.6;
    }
    .org-value-grid li { margin-bottom: 5px; }
    .arena-card {
      padding: 9px 13px;
      margin-bottom: 8px;
      font-size: 9.2pt;
      line-height: 1.46;
    }
    .arena-card ul { margin: 3px 0 5px; }
    .arena-card li { margin-bottom: 2px; }
    .spot-card {
      background: #FFFFFF;
      border: 1px solid #D1D1D1;
      border-inline-start: 4px solid #393747;
      border-radius: 8px;
      padding: 8px 11px;
      font-size: 9.1pt;
      line-height: 1.45;
    }
    .comm-block, .modify-block {
      break-inside: avoid;
      page-break-inside: avoid;
      margin-bottom: 9px;
    }
    .dual-bar-wrap { break-inside: avoid; page-break-inside: avoid; margin-bottom: 12px; width: 100%; }
    .dual-bar-wrap svg { width: 100% !important; max-width: 100% !important; height: auto !important; display: block; }
    .visual-dash-bottom {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
      align-items: stretch;
      width: 100%;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .wheel-card {
      background: #FFFFFF;
      border: 1.5px solid #D1D1D1;
      border-radius: 12px;
      padding: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      height: 100%;
    }
    .wheel-card svg { width: 100% !important; max-width: 100% !important; max-height: 78mm !important; height: auto !important; border: none !important; }
    .energy-card {
      background: #FEFCE8;
      border: 1.5px solid #CA8A04;
      border-radius: 12px;
      padding: 14px 16px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      height: 100%;
      margin: 0;
    }
    .qr-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin: 16px 0; }
    .qr-card {
      background: #FFFFFF;
      border: 1.5px solid #D1D1D1;
      border-top: 4px solid #F26F24;
      border-radius: 12px;
      padding: 14px 16px;
      text-align: center;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .tendency-row {
      display: grid;
      grid-template-columns: 1.32fr 242px;
      gap: 10px;
      align-items: center;
      padding: 6.5px 10px;
      border: 1px solid #D1D1D1;
      border-radius: 10px;
      margin-bottom: 6px;
      background: #FFFFFF;
      font-size: 9.15pt;
      line-height: 1.42;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .pair-chip {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 3px 9px;
      border-radius: 999px;
      background: #FFFFFF;
      border: 1.5px solid #D1D1D1;
      font-weight: 800;
      font-size: 8.6pt;
      margin: 2px 0;
      direction: ltr;
    }
    .ws-line { border-bottom: 1px dashed #737373; height: 22px; margin: 4px 0; }
    .ws-line-tall { border-bottom: 1px solid #737373; height: 26px; margin: 4px 0; }
    .ws-full-item { margin-bottom: 11px; }
    .page-break { break-before: page; page-break-before: always; }
  `;
}

/**
 * Build full Executive HTML for Individual 4-Part DISC Report PDF
 */
export function buildDiscPdfHtml(r, { embedFonts = false } = {}) {
  const ar = (r.person?.language || "ar") !== "en";
  const n = r.narrative || {};
  const sc = r.scoring;
  const so = n.styleOverview || {};
  const p1 = r.part1Reference || {};
  const p3 = r.part3Reference || {};
  const dateStr = new Date(r.generatedAt || Date.now()).toLocaleDateString(ar ? "ar-SA" : "en-US", {
    year: "numeric",
    month: "long",
    day: "numeric"
  });
  const focusLbl =
    r.person.focus === "work"
      ? ar ? "العمل والقيادة" : "Work & Leadership"
      : r.person.focus === "social"
      ? ar ? "الحياة الاجتماعية" : "Social"
      : ar ? "الأسرة" : "Family";

  const tocGroups = [
    {
      id: "part-1",
      title: ar ? "الجزء الأول: فهم أنماط DISC الأربعة" : "PART I: Understanding All Four DISC Styles",
      items: [
        { id: "sec-1-1", title: ar ? "1.1 الصفات السلوكية والوتيرة والأولوية للأنماط الأربعة" : "1.1 Behavioral Descriptors, Directness & Pace" },
        { id: "sec-1-2", title: ar ? "1.2 جدول المقارنة الشامل (16 بُعداً — تشمل التصرف عند النزاع)" : "1.2 A Deeper Look: 16-Row Style Comparison Matrix" },
        { id: "sec-1-3", title: ar ? "1.3 دليل التواصل الفعّال مع كل نمط (D, I, S, C)" : "1.3 Communicating Effectively With Each Style (D, I, S, C)" }
      ]
    },
    {
      id: "part-2",
      title: ar ? `الجزء الثاني: فهم نفسك ونمطك بالتفصيل (${sc.combinedCode})` : `PART II: Understanding Yourself (${sc.combinedCode})`,
      items: [
        { id: "sec-2-1", title: ar ? "2.1 اللوحة البصرية: الرسوم المزدوجة وعجلة الأنماط وتحليل الطاقة" : "2.1 Visual Dashboard: Dual eGraphs, Wheel & Energy Stretch" },
        { id: "sec-2-2", title: ar ? "2.2 الخصائص السلوكية العامة ونظرة شاملة على نمطك" : "2.2 General Characteristics & Behavioral Style Overview" },
        { id: "sec-2-3-adp", title: ar ? "2.3 خريطة الكلمات السلوكية الكاملة — النمط المتكيّف (المستويات 1–6)" : "2.3 Full 6-Level Word Sketch Grid — Adapted Style" },
        { id: "sec-2-3-nat", title: ar ? "2.3 خريطة الكلمات السلوكية الكاملة — النمط الفطري (المستويات 1–6)" : "2.3 Full 6-Level Word Sketch Grid — Natural Style" },
        { id: "sec-2-4", title: ar ? "2.4 دليل التواصل معك (افعل ولا تفعل)" : "2.4 Communication Tips for Others (DO & DON'T)" },
        { id: "sec-2-5", title: ar ? "2.5 المحفزات (الرغبات) والاحتياجات الأساسية" : "2.5 Your Motivations (Wants) & Core Needs" },
        { id: "sec-2-6", title: ar ? "2.6 القيمة المضافة للمؤسسة وأسلوب العمل والبيئة المثالية" : "2.6 What You Bring to the Organization" },
        { id: "sec-2-7", title: ar ? "2.7 السلوك والاحتياجات تحت الضغط وإدارة الخلافات" : "2.7 Your Behavior & Needs Under Stress" },
        { id: "sec-2-8", title: ar ? "2.8 مجالات التطوير والنمو العملي" : "2.8 Potential Areas for Improvement" },
        { id: "sec-2-9", title: ar ? "2.9 خطة العمل والإنتاجية التطبيقية (6 مهام عملية)" : "2.9 Actionable Productivity & Life-Work Playbook" },
        { id: "sec-2-10", title: ar ? "2.10 الميول السلوكية الـ12 — الجدول الملخص والتفاصيل البيانية" : "2.10 All 12 Behavioral Tendencies — Summary & Details" }
      ]
    },
    {
      id: "part-3",
      title: ar ? "الجزء الثالث: فهم الآخرين والتكيّف الذكي" : "PART III: Understanding Others & Adaptability",
      items: [
        { id: "sec-3-1", title: ar ? "3.1 القاعدة البلاتينية وسؤالا القوة للتعرف على أي نمط" : "3.1 The Platinum Rule & 2 Power Questions" },
        { id: "sec-3-2", title: ar ? "3.2 مصادر التوتر بين الأنماط (الوتيرة مقابل الأولوية)" : "3.2 Tension Among the Styles (Pace vs. Priority)" },
        { id: "sec-3-3", title: ar ? "3.3 جداول تعديل المباشرة والانفتاح والوتيرة والأولوية" : "3.3 Modifying Directness, Openness, Pace & Priority" },
        { id: "sec-3-4", title: ar ? "3.4 الدليل الكامل للتكيّف في 4 بيئات (العمل · المبيعات · الاجتماعي · التعلم)" : "3.4 Full Adaptability Across 4 Arenas" }
      ]
    },
    {
      id: "part-4",
      title: ar ? "الجزء الرابع: دفتر التطبيق والتمارين العملية" : "PART IV: Printable Actionable Workbook",
      items: [
        { id: "sec-4-1", title: ar ? "4.1 ورقة ملخص نمطك الشاملة (8 محاور للمشاركة)" : "4.1 Complete 8-Section Style Summary Worksheet" },
        { id: "sec-4-2", title: ar ? "4.2 تمرين إدارة التوتر وبناء الانسجام مع شخصين" : "4.2 Tension Among Styles Relationship Exercise" },
        { id: "sec-4-3", title: ar ? "4.3 خطة تدريب التكيّف الأسبوعية (4 خطوات)" : "4.3 4-Step Weekly Adaptability Practice" },
        { id: "sec-4-4", title: ar ? "4.4 تمرين بناء فريق القوة المتكامل (DISC Power Team)" : "4.4 Create Your DISC Power Team" },
        { id: "sec-conclusion", title: ar ? "4.5 الخاتمة والرسالة المهنية ورموز المسح السريع (QR)" : "4.5 Conclusion, Assurance & Quick-Scan QR Codes" }
      ]
    }
  ];

  return `<!DOCTYPE html>
<html lang="${ar ? "ar" : "en"}" dir="${ar ? "rtl" : "ltr"}">
<head>
  <meta charset="UTF-8" />
  <title>HotGraphic DISC — ${esc(r.person.full_name)} (${esc(sc.combinedCode)})</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@600;700;800&family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@600;700;800&family=Tajawal:wght@400;500;700;800&display=swap" rel="stylesheet" />
  <style>${sharedPdfCss(ar, `HotGraphic DISC · ${r.person.full_name} (${sc.combinedCode})`, { embedFonts })}</style>
</head>
<body>

  <!-- ==================== PAGE 1: FULL-BLEED GEOMETRIC EXECUTIVE COVER ==================== -->
  <section class="cover-page">
    ${buildGeometricCoverBackdropSvg()}

    <div class="cover-layer cover-top">
      <div class="cover-brand">
        ${buildCircularLogoSvg(32)}
        <span>HotGraphic DISC</span>
      </div>
      <div class="cover-domain"><a href="https://disc.hotgraphicksa.com" style="color:inherit;text-decoration:none;">disc.hotgraphicksa.com</a></div>
    </div>

    <div class="cover-layer cover-center">
      <div class="cover-accent-rule"></div>
      <div class="cover-kicker">${ar ? "التقرير التنفيذي المعتمد لتحليل الأنماط السلوكية" : "CERTIFIED EXECUTIVE BEHAVIORAL STYLES PROFILE"}</div>
      <h1 class="cover-title">DISC Self</h1>
      <p class="cover-subtitle">
        ${ar
          ? "تحليل معمّق للنمط المتكيّف والفطري، الميول السلوكية الـ12، خرائط الكلمات الكاملة، دليل التكيّف الذكي مع الآخرين، ودفتر التطبيق العملي."
          : "In-depth Adapted & Natural Graphs, 12 Behavioral Tendencies, Full 6-Level Word Sketches, 4-Arena Adaptability Playbook & Actionable Workbook."}
      </p>
    </div>

    <div class="cover-layer cover-bottom">
      <div class="cover-prepared">${ar ? "أُعدّ هذا التقرير التنفيذي خصيصاً لـ" : "EXCLUSIVELY PREPARED FOR"}</div>
      <div class="cover-recipient">${esc(r.person.full_name)}</div>

      <div class="cover-meta-row">
        <div>
          <span class="cover-meta-lbl">${ar ? "النمط السلوكي المعتمد" : "Behavioral Style"}</span>
          <strong>${esc(sc.combinedCode)} — ${esc(ar ? sc.archetype.ar : sc.archetype.en)}</strong>
        </div>
        <div>
          <span class="cover-meta-lbl">${ar ? "مجال التركيز" : "Assessment Focus"}</span>
          <strong>${esc(focusLbl)}</strong>
        </div>
        <div>
          <span class="cover-meta-lbl">${ar ? "تاريخ الإصدار" : "Issue Date"}</span>
          <strong>${esc(dateStr)}</strong>
        </div>
      </div>

      <div class="cover-scores-strip">
        <div>
          <strong style="color:#F26F24;margin-inline-end:6px;">Adapted:</strong>
          <span class="score-pill" style="background:#DC2626;">D ${sc.adapted.D}</span>
          <span class="score-pill" style="background:#CA8A04;">I ${sc.adapted.I}</span>
          <span class="score-pill" style="background:#16A34A;">S ${sc.adapted.S}</span>
          <span class="score-pill" style="background:#2563EB;">C ${sc.adapted.C}</span>
        </div>
        <div>
          <strong style="color:#393747;margin-inline-end:6px;">Natural:</strong>
          <span class="score-pill" style="background:#DC2626;">D ${sc.natural.D}</span>
          <span class="score-pill" style="background:#CA8A04;">I ${sc.natural.I}</span>
          <span class="score-pill" style="background:#16A34A;">S ${sc.natural.S}</span>
          <span class="score-pill" style="background:#2563EB;">C ${sc.natural.C}</span>
        </div>
      </div>
    </div>
  </section>

  <!-- ==================== PAGE 2: EXECUTIVE SUMMARY & CLICKABLE TABLE OF CONTENTS ==================== -->
  <section class="toc-page" id="sec-toc">
    <div class="exec-summary-strip">
      <div style="font-size:8.4pt;color:#F26F24;font-weight:800;">${ar ? "الملخص التنفيذي السريع" : "EXECUTIVE SNAPSHOT"}</div>
      <h1>${esc(r.person.full_name)} — ${esc(sc.combinedCode)} (${esc(ar ? sc.archetype.ar : sc.archetype.en)})</h1>
      <p style="margin:0;color:#737373;">${esc(n.executiveSummary || "")}</p>
    </div>

    <div class="toc-title-bar">
      <h2>${ar ? "فهرس المحتويات" : "Table of Contents"}</h2>
      <span style="font-size:8.4pt;color:#737373;font-weight:700;">${ar ? "انقر على أي عنوان للانتقال المباشر للصفحة" : "Click any section title to jump directly"}</span>
    </div>

    ${tocGroups
      .map(
        (grp) => `
      <a class="toc-part-row" href="#${grp.id}">
        <span>${esc(grp.title)}</span>
        <span class="toc-dots"></span>
        <span class="toc-pg" data-target="${grp.id}">—</span>
      </a>
      ${grp.items
        .map(
          (item) => `
        <a class="toc-row" href="#${item.id}">
          <span>${esc(item.title)}</span>
          <span class="toc-dots"></span>
          <span class="toc-pg" data-target="${item.id}">—</span>
        </a>`
        )
        .join("")}`
      )
      .join("")}
  </section>

  <!-- ==================== PART I: UNDERSTANDING ALL 4 DISC STYLES ==================== -->
  <div class="part-banner" id="part-1">
    <small>${ar ? "الجزء الأول — PART I" : "PART I"}</small>
    <h2>${ar ? "فهم أنماط DISC الأربعة بالكامل (لكي تفهم نفسك والآخرين من حولك)" : "Understanding All Four DISC Behavioral Styles"}</h2>
  </div>

  <div class="sec-h sec-h-first" id="sec-1-1">${ar ? "1.1 الصفات السلوكية والوتيرة والأولوية للأنماط الأربعة" : "1.1 Behavioral Descriptors, Directness & Pace of Each Style"}</div>
  <table class="disc-tbl disc-tbl-compact">
    <thead>
      <tr>
        ${(p1.coreStyles || []).map((st) => `<th class="th-${st.style}" style="width:25%;">${st.style} — ${esc(st.name)}</th>`).join("")}
      </tr>
    </thead>
    <tbody>
      <tr>
        ${(p1.coreStyles || []).map((st) => `<td><div class="desc-cols">${(st.descriptors || []).map((d) => `<span>• ${esc(d)}</span>`).join("")}</div></td>`).join("")}
      </tr>
      <tr style="background:#F8F8F8;">
        ${(p1.coreStyles || []).map((st) => `<td><strong>${esc(st.directness)} · ${esc(st.openness)}</strong><br>${esc(st.pace)} · ${esc(st.priority)}</td>`).join("")}
      </tr>
    </tbody>
  </table>

  <div class="sec-h" style="margin-top:8px;" id="sec-1-2">${ar ? "1.2 نظرة عميقة مقارنة بين الأنماط الأربعة (16 بُعداً — تشمل التصرف عند النزاع والضغط)" : "1.2 A Deeper Look at the Four DISC Styles (16-Row Comparison Matrix)"}</div>
  <table class="disc-tbl disc-tbl-compact">
    <thead>
      <tr>
        <th class="th-navy" style="width:18%;">${ar ? "البُعد / الموقف" : "Dimension / Situation"}</th>
        <th class="th-D" style="width:20.5%;">D · ${ar ? "الحازم القيادي" : "High Dominant"}</th>
        <th class="th-I" style="width:20.5%;">I · ${ar ? "المؤثر الاجتماعي" : "High Influencing"}</th>
        <th class="th-S" style="width:20.5%;">S · ${ar ? "الثابت الداعم" : "High Steady"}</th>
        <th class="th-C" style="width:20.5%;">C · ${ar ? "الدقيق التحليلي" : "High Conscientious"}</th>
      </tr>
    </thead>
    <tbody>
      ${(p1.deeperLookMatrix || [])
        .map(
          (row) => `
        <tr>
          <td><strong>${esc(ar ? row.arLabel : row.enLabel)}</strong></td>
          <td>${esc(ar ? row.D.ar : row.D.en)}</td>
          <td>${esc(ar ? row.I.ar : row.I.en)}</td>
          <td>${esc(ar ? row.S.ar : row.S.en)}</td>
          <td>${esc(ar ? row.C.ar : row.C.en)}</td>
        </tr>`
        )
        .join("")}
    </tbody>
  </table>

  <div class="sec-h page-break sec-h-first" id="sec-1-3">${ar ? "1.3 دليل التواصل الفعّال مع كل نمط (D, I, S, C)" : "1.3 Communicating Effectively With Each Style (D, I, S, C)"}</div>
  ${renderCommBlock("D", p1.communicatingWithStyles?.D, ar)}
  ${renderCommBlock("I", p1.communicatingWithStyles?.I, ar)}
  <div class="page-break"></div>
  ${renderCommBlock("S", p1.communicatingWithStyles?.S, ar)}
  ${renderCommBlock("C", p1.communicatingWithStyles?.C, ar)}

  <!-- ==================== PART II: UNDERSTANDING YOURSELF ==================== -->
  <div class="part-banner" id="part-2">
    <small>${ar ? "الجزء الثاني — PART II" : "PART II"}</small>
    <h2>${ar ? `فهم نفسك ونمطك الشخصي بالتفصيل — ${r.person.full_name} (${sc.combinedCode})` : `Understanding Yourself — ${r.person.full_name} (${sc.combinedCode})`}</h2>
  </div>

  <div class="sec-h sec-h-first" id="sec-2-1">${ar ? "2.1 اللوحة البصرية لدرجاتك: الرسوم المزدوجة وعجلة الأنماط وتحليل الطاقة" : "2.1 Your Visual Dashboard: Dual eGraphs, Pattern Wheel & Energy Stretch"}</div>
  <div class="dual-bar-wrap">${r.visuals.dualBarSvg}</div>
  <div class="visual-dash-bottom">
    <div class="wheel-card">${r.visuals.wheelSvg}</div>
    <div class="energy-card">
      <div>
        <strong style="font-size:10.4pt;color:#393747;">⚡ ${ar ? "تحليل فجوة التكيّف والطاقة:" : "Energy Stretch Analysis:"}</strong>
        <p style="margin:8px 0 10px;line-height:1.65;">${esc(n.energyStretchNote || "")}</p>
      </div>
      <div style="border-top:1px solid #CA8A04;padding-top:9px;font-size:9.2pt;">
        <div style="margin-bottom:4px;"><strong>★ ${ar ? "المتكيّف (العمل):" : "Adapted (Public):"}</strong> ${esc(sc.adaptedPattern)} (${esc(sc.adaptedCode4)})</div>
        <div><strong>● ${ar ? "الفطري (الطبيعي):" : "Natural (Core):"}</strong> ${esc(sc.naturalPattern)} (${esc(sc.naturalCode4)})</div>
      </div>
    </div>
  </div>

  <div class="sec-h page-break sec-h-first" id="sec-2-2">${ar ? "2.2 الخصائص السلوكية العامة ونظرة شاملة على نمطك" : "2.2 General Characteristics & Style Overview"}</div>
  <div class="overview-compact">
  <div class="box">${asList(n.generalCharacteristics).map((p) => `<p>${esc(p)}</p>`).join("")}</div>
  ${
    so.goals
      ? `<div class="box" style="background:#F8F8F8;">
          <strong style="color:#F26F24;font-size:10.2pt;">⭐ ${ar ? `ملخص شخصيتك السلوكية: ${sc.archetype.ar}` : `Your Behavioral Archetype: ${sc.archetype.en}`}</strong>
          <ul>
            <li><strong>${ar ? "السمة العاطفية:" : "Emotional Characteristic:"}</strong> ${esc(so.emotionalCharacteristic)}</li>
            <li><strong>${ar ? "الأهداف الرئيسية:" : "Goals:"}</strong> ${esc(so.goals)}</li>
            <li><strong>${ar ? "كيف يقيّم الآخرين:" : "How Others Are Valued:"}</strong> ${esc(so.howOthersValued)}</li>
            <li><strong>${ar ? "كيف يؤثر في المجموعة:" : "Influences Group:"}</strong> ${esc(so.influencesGroup)}</li>
            <li><strong>${ar ? "القيمة للمؤسسة:" : "Value to the Organization:"}</strong> ${esc(so.valueToOrganization)}</li>
            <li><strong>${ar ? "نقاط الحذر:" : "Cautions:"}</strong> ${esc(so.cautions)}</li>
            <li><strong>${ar ? "تحت الضغط:" : "Under Pressure:"}</strong> ${esc(so.underPressure)}</li>
            <li><strong>${ar ? "المخاوف:" : "Fears:"}</strong> ${esc(so.fears)}</li>
          </ul>
        </div>`
      : ""
  }
  </div>

  ${renderFullWordSketchTable(
    ar ? `خريطة النمط المتكيّف (Graph I) — ${sc.adaptedPattern} (${sc.adaptedCode4})` : `Word Sketch: Adapted Style (Graph I) — ${sc.adaptedPattern} (${sc.adaptedCode4})`,
    sc.adaptedSegments,
    r.wordSketchFullMatrix,
    ar,
    `<div class="sec-h sec-h-first" id="sec-2-3-adp">${ar ? "2.3 خريطة الكلمات السلوكية الكاملة — المستويات 1 إلى 6 (المتكيّف)" : "2.3 Full 6-Level Word Sketch — Adapted Style"}</div>`
  )}

  ${renderFullWordSketchTable(
    ar ? `خريطة النمط الفطري (Graph II) — ${sc.naturalPattern} (${sc.naturalCode4})` : `Word Sketch: Natural Style (Graph II) — ${sc.naturalPattern} (${sc.naturalCode4})`,
    sc.naturalSegments,
    r.wordSketchFullMatrix,
    ar,
    `<div class="sec-h sec-h-first" id="sec-2-3-nat">${ar ? "2.3 تابع: خريطة الكلمات السلوكية الكاملة — المستويات 1 إلى 6 (الفطري)" : "2.3 Continued: Full 6-Level Word Sketch — Natural Style"}</div>`
  )}

  <div class="sec-h page-break" id="sec-2-4">${ar ? `2.4 دليل التواصل مع ${r.person.full_name} (افعل ولا تفعل)` : "2.4 Communication Tips for Others (DO & DON'T)"}</div>
  <div class="grid-2">
    <div class="box box-do"><strong>✅ ${ar ? "افعل عند التواصل معه:" : "DO:"}</strong><ul>${asList(n.communicationDo).map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>
    <div class="box box-dont"><strong>⛔ ${ar ? "تجنب عند التواصل معه:" : "DON'T:"}</strong><ul>${asList(n.communicationDont).map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>
  </div>

  <div class="sec-h" id="sec-2-5">${ar ? "2.5 المحفزات (الرغبات) والاحتياجات الأساسية" : "2.5 Your Motivations (Wants) & Core Needs"}</div>
  <div class="grid-2">
    <div class="box"><strong>🔥 ${ar ? "المحفزات والرغبات:" : "Motivated By:"}</strong><ul>${asList(n.motivationsWants).map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>
    <div class="box"><strong>🛡️ ${ar ? "الاحتياجات الأساسية:" : "Core Needs:"}</strong><ul>${asList(n.coreNeeds).map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>
  </div>

  <div class="sec-h page-break sec-h-first" id="sec-2-6">${ar ? "2.6 القيمة المضافة للمؤسسة وأسلوب العمل والبيئة المثالية" : "2.6 What You Bring to the Organization"}</div>
  <div class="grid-3 org-value-grid">
    <div class="box"><strong>💪 ${ar ? "نقاط القوة:" : "Your Strengths:"}</strong><ul>${asList(n.organizationStrengths).map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>
    <div class="box"><strong>⚙️ ${ar ? "أسلوب العمل:" : "Work Style Tendencies:"}</strong><ul>${asList(n.workStyleTendencies).map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>
    <div class="box"><strong>🌟 ${ar ? "البيئة المثالية:" : "Ideal Environment:"}</strong><ul>${asList(n.idealEnvironment).map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>
  </div>
  <div class="box" style="background:#FFF5EE;border-color:#F26F24;margin-top:8px;">
    <strong style="color:#F26F24;">🧭 ${ar ? "ملخص القيمة التنفيذية لنمطك:" : "Executive Value Summary:"}</strong>
    <p style="margin:4px 0 0;color:#393747;">${esc(so.valueToOrganization || n.executiveSummary || "")}</p>
  </div>

  <div class="sec-h page-break sec-h-first" id="sec-2-7">${ar ? "2.7 السلوك والاحتياجات تحت الضغط وإدارة الخلافات" : "2.7 Your Behavior & Needs Under Stress"}</div>
  <div class="compact-grid">
    <div class="grid-2">
      <div class="box"><strong>${ar ? "نظرتك لنفسك:" : "Potential Self Perception:"}</strong><ul>${asList(n.underStressSelfView).map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>
      <div class="box box-warn"><strong>${ar ? "كيف قد يراك الآخرون تحت الضغط:" : "Under Stress May Be Perceived As:"}</strong><ul>${asList(n.underStressOthersView).map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>
    </div>
    <div class="grid-2">
      <div class="box"><strong>${ar ? "ما تحتاجه تحت الضغط:" : "Under Stress You Need:"}</strong><ul>${asList(n.underStressNeeds).map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>
      <div class="box box-do"><strong>${ar ? "استراتيجيات تقليل الصراع وزيادة الانسجام:" : "Strategies to Reduce Conflict:"}</strong><ul>${asList(n.conflictStrategies).map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>
    </div>
    ${asList(n.conflictPatterns).length ? `<div class="box"><strong>${ar ? "سلوكك المعتاد عند الخلاف:" : "Typical Behaviors in Conflict:"}</strong><ul>${asList(n.conflictPatterns).map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>` : ""}

    <div class="sec-h" style="margin:10px 0 6px;" id="sec-2-8">${ar ? "2.8 مجالات التطوير والنمو العملي" : "2.8 Potential Areas for Improvement"}</div>
    <div class="box"><ul>${asList(n.growthAreas).map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>
  </div>

  <div class="sec-h page-break sec-h-first" id="sec-2-9">${ar ? `2.9 خطة العمل والإنتاجية التطبيقية لـ ${r.person.full_name} (خطوات عملية للعمل والمنزل)` : `2.9 Actionable Productivity & Life-Work Playbook for ${r.person.full_name}`}</div>
  ${(Array.isArray(n.actionableProductivityPlan) ? n.actionableProductivityPlan : [])
    .map(
      (task, idx) => `
    <div class="action-card">
      <strong style="color:#393747;font-size:10pt;">${idx + 1}. ${esc(task.title)}</strong>
      <div style="font-size:8.9pt;color:#F26F24;font-weight:700;margin:2px 0;">${ar ? "لماذا تناسب نمطك:" : "Why this fits your profile:"} ${esc(task.why)}</div>
      <div style="color:#475569;">✔ ${esc(task.steps)}</div>
    </div>`
    )
    .join("")}

  <div class="sec-h page-break" id="sec-2-10">${ar ? "2.10 الميول السلوكية الـ12 — الجدول الملخص والتفاصيل البيانية الكاملة" : "2.10 The 12 Behavioral Tendencies — Summary Table & Full Details"}</div>
  <table class="disc-tbl">
    <thead>
      <tr>
        <th class="th-navy" style="width:46%;">${ar ? "الميل السلوكي" : "Behavioral Tendency"}</th>
        <th class="th-navy" style="width:27%;">${ar ? "الفطري (Natural)" : "Natural"}</th>
        <th class="th-navy" style="width:27%;">${ar ? "المتكيّف (Adapted)" : "Adapted"}</th>
      </tr>
    </thead>
    <tbody>
      ${(sc.tendencies || [])
        .map(
          (t) => `
        <tr>
          <td><strong>${esc(ar ? t.arName : t.enName)}</strong><div style="color:#737373;font-size:8.4pt;">${esc(ar ? t.descAr : t.descEn)}</div></td>
          <td style="color:#F26F24;font-weight:700;">${esc(ar ? t.natural.labelAr : t.natural.labelEn)} (${t.natural.band})</td>
          <td style="color:#393747;font-weight:700;">${esc(ar ? t.adapted.labelAr : t.adapted.labelEn)} (${t.adapted.band})</td>
        </tr>`
        )
        .join("")}
    </tbody>
  </table>
  <div class="sec-h page-break sec-h-first" id="sec-2-10-details">${ar ? "2.10 تابع: شرح الميول السلوكية الـ12 بالتفصيل والرسوم البيانية" : "2.10 Continued: 12 Behavioral Tendencies — Details & Graphs"}</div>
  <div class="box" style="background:#F8F8F8;font-size:8.4pt;padding:5px 10px;margin-bottom:6px;line-height:1.4;">
    <strong>${ar ? "دليل قراءة الشدة:" : "Frequency Legend:"}</strong>
    ${ar
      ? "<b>HI</b> (واضح جداً في معظم المواقف) · <b>HM</b> (متكرر في كثير من المواقف) · <b>MOD</b> (متوازن حسب الموقف) · <b>LM</b> (أحياناً) · <b>LOW</b> (مرن/موقفي) — المربع الأزرق المتقطع يمثل نطاق 68% من عامة الناس."
      : "<b>HI</b> (Clearly observed in most situations) · <b>HM</b> (Frequently observed) · <b>MOD</b> (Situational balance) · <b>LM</b> (Sometimes) · <b>LOW</b> (Flexible/situational) — The dashed blue box represents the typical 68% population range."}
  </div>
  ${(sc.tendencies || [])
    .map(
      (t, idx) => `
    ${idx === 4 || idx === 8 ? '<div class="page-break"></div>' : ""}
    <div class="tendency-row">
      <div>
        <strong style="font-size:9.7pt;">${esc(ar ? t.arName : t.enName)}</strong>
        <div style="margin-top:2px;"><span style="color:#F26F24;font-weight:800;">${ar ? "الفطري" : "Natural"} (${t.natural.band}):</span> ${esc(t.naturalText || (ar ? t.natural.labelAr : t.natural.labelEn))}</div>
        <div style="margin-top:2px;"><span style="color:#393747;font-weight:800;">${ar ? "المتكيّف" : "Adapted"} (${t.adapted.band}):</span> ${esc(t.adaptedText || (ar ? t.adapted.labelAr : t.adapted.labelEn))}</div>
      </div>
      <div>${t.barSvg}</div>
    </div>`
    )
    .join("")}

  <!-- ==================== PART III: UNDERSTANDING OTHERS & ADAPTABILITY ==================== -->
  <div class="part-banner" id="part-3">
    <small>${ar ? "الجزء الثالث — PART III" : "PART III"}</small>
    <h2>${ar ? "فهم الآخرين والتكيّف الذكي (القاعدة البلاتينية في 4 بيئات)" : "Understanding Others & Adaptability"}</h2>
  </div>

  <div class="sec-h sec-h-first" id="sec-3-1">${ar ? "3.1 القاعدة البلاتينية وسؤالا القوة للتعرف على نمط أي شخص في 30 ثانية" : "3.1 The Platinum Rule & 2 Power Questions to Recognize Any Style"}</div>
  <div class="box" style="padding:13px 16px;">
    <p style="margin-bottom:8px;"><strong>${ar ? "القاعدة البلاتينية:" : "The Platinum Rule:"}</strong> ${ar ? "عامل الآخرين بالطريقة التي يفضّلون هم أن يُعاملوا بها وفق نمطهم، لا وفق نمطك فقط." : "Treat others the way THEY want to be treated based on their behavioral style, not just yours."}</p>
    <ol style="margin-bottom:10px;">
      <li><strong>${ar ? "هل أسلوبهم مباشر وسريع (Direct) أم غير مباشر وهادئ (Indirect)؟" : "Are they DIRECT (faster) or INDIRECT (slower) in communication?"}</strong></li>
      <li><strong>${ar ? "هل هم متحفظون وموجّهون للمهام (Guarded / Task) أم منفتحون وموجّهون للناس (Open / People)؟" : "Are they GUARDED (task-focused) or OPEN (people-focused)?"}</strong></li>
    </ol>
    <div class="grid-2" style="margin-top:8px;">
      <div class="spot-card" style="border-inline-start-color:#DC2626;">
        <strong style="color:#DC2626;">🔴 D — ${ar ? "مباشر + متحفظ" : "Direct + Guarded"}</strong>
        <div style="color:#475569;margin-top:2px;">${ar ? "وتيرة سريعة · يركّز على المهام والنتائج. ابدأ بالخلاصة والعائد العملي مباشرة." : "Faster-paced · Task & Results focus. Lead with the bottom line and clear ROI."}</div>
      </div>
      <div class="spot-card" style="border-inline-start-color:#CA8A04;">
        <strong style="color:#CA8A04;">🟡 I — ${ar ? "مباشر + منفتح" : "Direct + Open"}</strong>
        <div style="color:#475569;margin-top:2px;">${ar ? "وتيرة سريعة · يركّز على الناس والعلاقات. ابدأ بترحيب دافئ وحماس ورؤية ملهمة." : "Faster-paced · People & Energy focus. Open warmly with stories and big-picture energy."}</div>
      </div>
      <div class="spot-card" style="border-inline-start-color:#16A34A;">
        <strong style="color:#16A34A;">🟢 S — ${ar ? "غير مباشر + منفتح" : "Indirect + Open"}</strong>
        <div style="color:#475569;margin-top:2px;">${ar ? "وتيرة هادئة · يركّز على الناس والاستقرار. تواصل بهدوء وقدّم خطوات مطمئنة." : "Slower-paced · People & Stability focus. Build trust steadily with calm, step-by-step clarity."}</div>
      </div>
      <div class="spot-card" style="border-inline-start-color:#2563EB;">
        <strong style="color:#2563EB;">🔵 C — ${ar ? "غير مباشر + متحفظ" : "Indirect + Guarded"}</strong>
        <div style="color:#475569;margin-top:2px;">${ar ? "وتيرة هادئة · يركّز على المهام والمعايير. قدّم حقائق موثّقة وامنحه وقتاً للتدقيق." : "Slower-paced · Task & Standards focus. Bring verified data and allow time to analyze."}</div>
      </div>
    </div>
  </div>

  <div class="sec-h" style="margin-top:16px;" id="sec-3-2">${ar ? "3.2 مصادر التوتر بين الأنماط (الوتيرة مقابل الأولوية)" : "3.2 Tension Among the Styles (Pace vs. Priority)"}</div>
  <div class="grid-3">
    <div class="box" style="padding:12px 14px;">
      <strong>${ar ? "1. اختلاف الوتيرة فقط (Pace)" : "1. PACE Difference"}</strong>
      <div style="margin:8px 0;display:flex;flex-direction:column;gap:5px;align-items:flex-start;">
        <span class="pair-chip">🟢 High S &nbsp;⇄&nbsp; 🟡 High I</span>
        <span class="pair-chip">🔵 High C &nbsp;⇄&nbsp; 🔴 High D</span>
      </div>
      <p style="color:#475569;margin:6px 0 0;">${ar ? "نفس الأولوية الأساسية لكن سرعة التنفيذ والحديث مختلفة." : "Same core priority, different execution speed."}</p>
    </div>
    <div class="box" style="padding:12px 14px;">
      <strong>${ar ? "2. اختلاف الأولوية فقط (Priority)" : "2. PRIORITY Difference"}</strong>
      <div style="margin:8px 0;display:flex;flex-direction:column;gap:5px;align-items:flex-start;">
        <span class="pair-chip">🔴 High D &nbsp;⇄&nbsp; 🟡 High I</span>
        <span class="pair-chip">🔵 High C &nbsp;⇄&nbsp; 🟢 High S</span>
      </div>
      <p style="color:#475569;margin:6px 0 0;">${ar ? "نفس الوتيرة المريحة لكن تركيز على المهام مقابل العلاقات." : "Same comfortable pace, task vs. people priority."}</p>
    </div>
    <div class="box box-warn" style="padding:12px 14px;">
      <strong>${ar ? "3. اختلاف الوتيرة والأولوية معاً" : "3. BOTH Pace & Priority"}</strong>
      <div style="margin:8px 0;display:flex;flex-direction:column;gap:5px;align-items:flex-start;">
        <span class="pair-chip">🟢 High S &nbsp;⇄&nbsp; 🔴 High D</span>
        <span class="pair-chip">🔵 High C &nbsp;⇄&nbsp; 🟡 High I</span>
      </div>
      <p style="color:#475569;margin:6px 0 0;">${ar ? "ثنائيات متقابلة تمنح أقصى تكامل مهني عند التكيّف الواعي!" : "Diagonal pairs with maximum blind-spot coverage when adapting!"}</p>
    </div>
  </div>
  <div class="box" style="background:#FFF5EE;border-color:#F26F24;margin-top:8px;padding:11px 15px;">
    <strong style="color:#F26F24;">💡 ${ar ? "قاعدة التطبيق السريع:" : "Quick-Application Rule:"}</strong>
    <span style="color:#393747;">${ar ? "عندما تشعر بتوتر مع زميل أو عميل، اسأل نفسك فوراً: هل التوتر بسبب الوتيرة (أسرع/أبطأ) أم الأولوية (مهام/علاقات)؟ تعديل بُعد واحد فقط يزيل أكثر من 70% من الاحتكاك." : "Whenever friction rises with a colleague or client, pause and ask: is this a Pace gap (faster/slower) or a Priority gap (task/people)? Adjusting just one dimension resolves over 70% of tension."}</span>
  </div>

  <div class="sec-h page-break sec-h-first" id="sec-3-3">${ar ? "3.3 جداول تعديل المباشرة والانفتاح والوتيرة والأولوية" : "3.3 Modifying Directness, Openness, Pace & Priority"}</div>
  ${renderModifyBlock(p3.adaptModifyGuides?.directness, ar)}
  ${renderModifyBlock(p3.adaptModifyGuides?.openness, ar)}
  ${renderModifyBlock(p3.adaptModifyGuides?.pacePriority, ar)}

  <div class="sec-h page-break sec-h-first" id="sec-3-4">${ar ? "3.4 الدليل الكامل للتكيّف في 4 بيئات (العمل · المبيعات · الاجتماعي · التعلم)" : "3.4 Full Adaptability Across 4 Arenas (Work, Sales, Social & Learning)"}</div>
  ${(r.adaptabilityPlaybook || [])
    .map(
      (st, idx) => `
    ${idx === 2 ? '<div class="page-break"></div>' : ""}
    <div class="box arena-card" style="border-top:4px solid ${st.color};">
      <h3 style="margin:0 0 6px;color:${st.color};">${st.style} — ${esc(st.name)} (${esc(st.pace)} · ${esc(st.priority)})</h3>
      <div class="grid-2">
        <div><strong>💼 ${ar ? "في العمل (ساعدهم على):" : "At Work (Help Them To):"}</strong><ul>${(st.atWork || []).map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>
        <div><strong>🤝 ${ar ? "في المبيعات والعملاء:" : "In Sales & Service:"}</strong><ul>${(st.inSales || []).map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>
        <div><strong>☕ ${ar ? "في الحياة الاجتماعية:" : "In Social Settings:"}</strong><ul>${(st.inSocial || []).map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>
        <div><strong>📚 ${ar ? "في بيئات التعلم:" : "In Learning Environments:"}</strong><ul>${(st.inLearning || []).map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>
      </div>
    </div>`
    )
    .join("")}

  <!-- ==================== PART IV: PRINTABLE ACTIONABLE WORKBOOK ==================== -->
  <div class="part-banner" id="part-4">
    <small>${ar ? "الجزء الرابع — PART IV (دفتر التطبيق والتمارين)" : "PART IV — ACTIONABLE WORKBOOK"}</small>
    <h2>${ar ? "دفتر التطبيق العملي والتمارين (اطبع واملأ لتحويل القراءة إلى نتائج ملموسة)" : "Actionable Workbook & Printable Exercises"}</h2>
  </div>

  <div class="sec-h sec-h-first" id="sec-4-1">${ar ? `4.1 ورقة ملخص نمط ${r.person.full_name} الشاملة (8 محاور للمشاركة مع المدير أو الفريق)` : `4.1 Complete Summary Worksheet of ${r.person.full_name}'s Style`}</div>
  <div class="box" style="padding:14px 18px;">
    <p style="color:#475569;margin-bottom:12px;">${ar ? "التواصل عملية ثنائية الاتجاه — اختر أهم نقطتين من كل قسم في التقرير ودوّنهما بخط يدك هنا لمشاركتهما مع مديرك أو زملائك أو شريك حياتك:" : "Communication is a two-way street — write down your top 2 points from each section of this report to share with coworkers, leaders, or family:"}</p>
    <div class="ws-full-item"><strong>1. ${ar ? "أهم نصيحتين للتواصل معي (افعل / تجنب):" : "COMMUNICATION DOS & DON’TS:"}</strong><div class="ws-line-tall"></div><div class="ws-line-tall"></div></div>
    <div class="ws-full-item"><strong>2. ${ar ? "أهم محفّزين ورغبتين لديّ:" : "YOUR MOTIVATIONS: WANTS:"}</strong><div class="ws-line-tall"></div><div class="ws-line-tall"></div></div>
    <div class="ws-full-item"><strong>3. ${ar ? "أهم احتياجين أساسيين لنجاحي:" : "YOUR MOTIVATIONS: NEEDS:"}</strong><div class="ws-line-tall"></div><div class="ws-line-tall"></div></div>
    <div class="ws-full-item"><strong>4. ${ar ? "أبرز نقطتي قوة أقدّمهما للمؤسسة:" : "YOUR STRENGTHS:"}</strong><div class="ws-line-tall"></div><div class="ws-line-tall"></div></div>
    <div class="ws-full-item"><strong>5. ${ar ? "أبرز سمتين في أسلوب عملي اليومي:" : "YOUR WORK STYLE TENDENCIES:"}</strong><div class="ws-line-tall"></div><div class="ws-line-tall"></div></div>
    <div class="ws-full-item"><strong>6. ${ar ? "أهم عاملين في بيئة العمل المثالية لي:" : "EFFECTIVE ENVIRONMENTAL FACTORS:"}</strong><div class="ws-line-tall"></div><div class="ws-line-tall"></div></div>
    <div class="ws-full-item"><strong>7. ${ar ? "مجالان سألتزم بتطويرهما هذا الشهر:" : "POTENTIAL AREAS FOR IMPROVEMENT:"}</strong><div class="ws-line-tall"></div><div class="ws-line-tall"></div></div>
    <div class="ws-full-item" style="margin-bottom:0;"><strong>8. ${ar ? "خطوتان إنتاجيتان سأطبقهما هذا الأسبوع:" : "TOP 2 PRODUCTIVITY ACTIONS THIS WEEK:"}</strong><div class="ws-line-tall"></div><div class="ws-line-tall"></div></div>
  </div>

  <div class="sec-h page-break" id="sec-4-2">${ar ? "4.2 تمرين إدارة التوتر وبناء الانسجام مع شخصين مهمين في حياتك أو عملك" : "4.2 Tension Among the Styles Relationship Exercise"}</div>
  <div class="box" style="background:#FFF5EE;border-color:#F26F24;">
    <strong>${ar ? "ملفي السريع:" : "My Quick Baseline:"}</strong>
    ${ar ? `نمطي: <b>${esc(sc.combinedCode)}</b> · وتيرتي: <b>${esc(sc.primaryNatural.ar.pace)}</b> · أولويتي: <b>${esc(sc.primaryNatural.ar.priority)}</b>` : `My Style: <b>${esc(sc.combinedCode)}</b> · Pace: <b>${esc(sc.primaryNatural.en.pace)}</b> · Priority: <b>${esc(sc.primaryNatural.en.priority)}</b>`}
  </div>
  <div class="grid-2">
    ${[1, 2]
      .map(
        (num) => `
      <div class="box">
        <strong style="color:#F26F24;">${ar ? `العلاقة رقم ${num} (مدير / زميل / شريك):` : `RELATIONSHIP ${num}:`}</strong>
        <div style="margin-top:6px;">${ar ? "الاسم:" : "Name:"}<div class="ws-line"></div></div>
        <div>${ar ? "النمط المتوقع (D/I/S/C):" : "Estimated Style (D/I/S/C):"}<div class="ws-line"></div></div>
        <div>${ar ? "الاختلاف (الوتيرة / الأولوية / كلاهما):" : "Difference (Pace / Priority / Both):"}<div class="ws-line"></div></div>
        <div>${ar ? "استراتيجية التكيّف التي سأجربها معه:" : "My Adaptation Strategy:"}<div class="ws-line"></div><div class="ws-line"></div></div>
      </div>`
      )
      .join("")}
  </div>

  <div class="sec-h" id="sec-4-3">${ar ? "4.3 خطة تدريب التكيّف العملية (4 خطوات أسبوعية)" : "4.3 4-Step Weekly Adaptability Practice"}</div>
  <div class="box">
    <ol>
      <li><strong>${ar ? "حدّد نمط الشخص المقابل بسؤالي القوة:" : "Identify their style with the 2 Power Questions:"}</strong> ${ar ? "هل هو مباشر أم هادئ؟ وهل يركّز على المهام أم على الناس؟" : "Direct vs. Indirect? Guarded/Task vs. Open/People?"}</li>
      <li><strong>${ar ? "راجع جدول التواصل الخاص بنمطه في الجزء الأول:" : "Review their Communication Table in Part I:"}</strong> ${ar ? "اختر سلوكاً واحداً فقط لتعديله في اجتماعك القادم معه." : "Pick just 1 adjustment to test in your next conversation."}</li>
      <li><strong>${ar ? "اضبط وتيرتك وأولويتك:" : "Match their Pace & Priority:"}</strong> ${ar ? "أبطئ قليلاً لـ (S/C)، واختصر وسرّع لـ (D/I)." : "Slow down and provide clarity for S/C; speed up and stay concise for D/I."}</li>
      <li><strong>${ar ? "اطلب تغذية راجعة ودوّن النتيجة:" : "Reflect & repeat what works:"}</strong> ${ar ? "لاحظ كيف يرتفع مستوى الثقة والارتياح عند الطرف الآخر فوراً." : "Notice how quickly rapport and trust climb when people feel understood."}</li>
    </ol>
  </div>

  <div class="sec-h" id="sec-4-4">${ar ? "4.4 تمرين بناء فريق القوة المتكامل (Create Your DISC Power Team)" : "4.4 Create Your DISC Power Team"}</div>
  <p style="color:#475569;">${ar ? "لمشروعك القادم، حدّد من يغطي كل دور من الأنماط الأربعة في فريقك بحيث يسند كل شخص نقاط ضعف الآخر:" : "For your next big project, map who brings each DISC strength to your Power Team so every blind spot is covered:"}</p>
  <table class="disc-tbl">
    <thead>
      <tr>
        <th class="th-navy" style="width:16%;">${ar ? "المجال" : "Category"}</th>
        <th class="th-D" style="width:21%;">D · ${ar ? "الحازم" : "Dominant"}</th>
        <th class="th-I" style="width:21%;">I · ${ar ? "المؤثر" : "Influencing"}</th>
        <th class="th-S" style="width:21%;">S · ${ar ? "الثابت" : "Steady"}</th>
        <th class="th-C" style="width:21%;">C · ${ar ? "الدقيق" : "Conscientious"}</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>${ar ? "نقاط القوة" : "Strengths"}</strong></td>
        ${["D", "I", "S", "C"].map((k) => `<td>${((ar ? p3.powerTeamTable?.[k]?.arStrengths : p3.powerTeamTable?.[k]?.enStrengths) || []).map((x) => `• ${esc(x)}`).join("<br>")}</td>`).join("")}
      </tr>
      <tr>
        <td><strong>${ar ? "سلوك العمل" : "Workplace Behaviors"}</strong></td>
        ${["D", "I", "S", "C"].map((k) => `<td>${((ar ? p3.powerTeamTable?.[k]?.arBehaviors : p3.powerTeamTable?.[k]?.enBehaviors) || []).map((x) => `• ${esc(x)}`).join("<br>")}</td>`).join("")}
      </tr>
      <tr>
        <td><strong>${ar ? "اسم عضو الفريق ودوره" : "Team Member & Role"}</strong></td>
        <td style="height:54px;"></td><td style="height:54px;"></td><td style="height:54px;"></td><td style="height:54px;"></td>
      </tr>
    </tbody>
  </table>

  <!-- ==================== CONCLUSION, SERIOUSNESS ASSURANCE & QR CODES PAGE ==================== -->
  <div class="part-banner" id="sec-conclusion">
    <small>${ar ? "الخاتمة والخطوة التالية — CONCLUSION & NEXT STEPS" : "CONCLUSION & NEXT STEPS"}</small>
    <h2>${ar ? `شكراً لثقتك بنا يا ${r.person.full_name} — كيف تستثمر هذا التقرير بجدية` : `Thank You, ${r.person.full_name} — Turning Insight Into Lasting Impact`}</h2>
  </div>

  <div class="box" style="background:#FFFFFF;border:1.5px solid #D1D1D1;border-inline-start:5px solid #393747;padding:14px 18px;margin-bottom:12px;">
    <h3 style="margin:0 0 6px;color:#393747;">🙏 ${ar ? "كلمة شكر وتقدير" : "A Note of Appreciation"}</h3>
    <p style="margin:0 0 8px;">
      ${ar
        ? `نشكرك بصدق يا <strong>${esc(r.person.full_name)}</strong> على استثمار وقتك في إتمام هذا التقييم السلوكي الاحترافي عبر منصة <strong>HotGraphic DISC</strong>. إن سعيك لفهم نمطك القيادي والمهني (${esc(sc.combinedCode)}) بوعي وعمق هو الخطوة الأهم نحو بناء علاقات أكثر انسجاماً، وقرارات أكثر ثباتاً، وإنتاجية مستدامة في العمل والحياة.`
        : `Thank you, <strong>${esc(r.person.full_name)}</strong>, for investing your time in completing this executive behavioral evaluation through <strong>HotGraphic DISC</strong>. Taking ownership of how you lead, communicate, and adapt (${esc(sc.combinedCode)}) is the single highest-leverage step toward stronger teams and calmer daily execution.`}
    </p>
  </div>

  <div class="box" style="background:#FFF5EE;border:1.5px solid #F26F24;padding:14px 18px;margin-bottom:14px;">
    <h3 style="margin:0 0 6px;color:#F26F24;">🛡️ ${ar ? "تأكيد مهني وعلمي: هذا التقرير أداة تطوير حقيقية وليس للتسلية" : "Professional Assurance: A Serious Behavioral Instrument — Not Entertainment"}</h3>
    <p style="margin:0 0 7px;">
      ${ar
        ? "نؤكد لك أن محتوى هذا التقرير ليس ترفيهاً ولا تسليةً عابرة ولا تكهّنات عشوائية؛ بل هو <strong>تقييم سلوكي مهني منضبط</strong> يعتمد على منهجية <strong>DISC</strong> العالمية المعتمدة في كبرى المؤسسات والشركات لتطوير القادة وفرق العمل، ويقيس استجاباتك السلوكية القابلة للملاحظة عبر بُعدَي المباشرة والانفتاح في بيئة العمل والراحة."
        : "Please treat the insights in this report with professional seriousness. This evaluation is <strong>not entertainment, guesswork, or a casual personality quiz</strong> — it is a structured behavioral assessment grounded in the globally practiced <strong>DISC framework</strong> used by executives, coaches, and organizations to measure observable communication, pace, priority, and stress dynamics."}
    </p>
    <p style="margin:0 0 7px;color:#393747;font-size:9.3pt;">
      ${ar
        ? "<strong>المرونة والتطوّر على المدى الطويل:</strong> أنماط DISC ليست قوالب جامدة؛ إذ يمكن أن تتغيّر نتائجك تدريجياً على <strong>المدى الطويل</strong> مع تغيّر المراحل والمسؤوليات، أو عندما تتخذ <strong>قراراً واعياً بتطوير وتعديل جوانب محددة</strong> في أسلوبك. وبالمقابل، يمكنك ببساطة <strong>التأقلم الذكي مع وضعك ونمطك الحالي</strong> واستثمار نقاط قوتك الفطرية كما هي لتحقيق إنجازات أكبر بأقل استنزاف للطاقة."
        : "<strong>Long-Term Evolution & Conscious Choice:</strong> DISC profiles are never rigid boxes. Your results can naturally evolve over the <strong>long term</strong> as your roles and life stages shift, or whenever you make a <strong>conscious decision to develop specific aspects</strong> of your behavior. Equally, you can choose to <strong>work harmoniously with your current profile</strong>—adapting your environment around your strengths to achieve far more with less stress."}
    </p>
    <p style="margin:0;color:#737373;font-size:9.1pt;">
      ${ar
        ? "تذكّر دائماً: لا يوجد نمط «أفضل» أو «أسوأ» بين الأنماط الأربعة — فلكل نمط نقاط قوة استثنائية ومجالات للتطوير. احتفظ بهذا التقرير كمرجع عملي دائم، وارجع لتمارين الجزء الرابع كل ربع سنة لملاحظة تطورك الحقيقي."
        : "Remember: there is no 'best' or 'worst' DISC style. Every profile carries unique executive strengths and growth edges. Keep this document as an active reference and revisit the Part IV workbook quarterly to track your real progress."}
    </p>
  </div>

  <div class="sec-h" style="margin-top:6px;">📱 ${ar ? "الخطوة التالية — امسح الرمز أو اضغط على الرابط للانتقال المباشر" : "Next Steps — Scan QR Code or Click Link to Open Directly"}</div>
  <div class="qr-grid">
    <div class="qr-card" style="border-top-color:#393747;">
      <a href="https://disc.hotgraphicksa.com" style="display:inline-block;text-decoration:none;">
        ${buildRealQrSvg("https://disc.hotgraphicksa.com", "#393747")}
      </a>
      <h3 style="margin:10px 0 4px;text-align:center;">🔄 ${ar ? "إعادة الاختبار أو بدء تقييم جديد" : "Take the Test Again / Start Over"}</h3>
      <p style="font-size:8.6pt;color:#737373;margin:0 0 8px;">
        ${ar ? "امسح الرمز لبدء اختبار DISC جديد، أو مراجعة تقاريرك المحفوظة والتحدث مع المستشار الذكي، أو مقارنة التوافق مجاناً." : "Scan to start a fresh DISC evaluation, view your saved reports, chat with the AI Coach, or run a free 2-person match."}
      </p>
      <a href="https://disc.hotgraphicksa.com" style="font-size:8.6pt;font-weight:800;color:#F26F24;text-decoration:underline;direction:ltr;display:inline-block;">https://disc.hotgraphicksa.com</a>
    </div>
    <div class="qr-card" style="border-top-color:#F26F24;">
      <a href="https://disc.hotgraphicksa.com/start" style="display:inline-block;text-decoration:none;">
        ${buildRealQrSvg("https://disc.hotgraphicksa.com/start", "#393747")}
      </a>
      <h3 style="margin:10px 0 4px;text-align:center;">🌟 ${ar ? "صفحة تعريف التقرير — شاركها مع من تحب" : "Executive Report Overview — Share With Others"}</h3>
      <p style="font-size:8.6pt;color:#737373;margin:0 0 8px;">
        ${ar ? "استفدت من تقريرك؟ شارك هذا الرمز مع زملائك أو فريق عملك أو عائلتك ليتعرفوا على مميزات التقرير التنفيذي ويبدؤوا تجربتهم." : "Found your report valuable? Share this QR code with colleagues, leaders, or family so they can explore the Executive DISC Report."}
      </p>
      <a href="https://disc.hotgraphicksa.com/start" style="font-size:8.6pt;font-weight:800;color:#F26F24;text-decoration:underline;direction:ltr;display:inline-block;">https://disc.hotgraphicksa.com/start</a>
    </div>
  </div>

  <div style="margin-top:16px;padding-top:12px;border-top:1.5px solid #D1D1D1;display:flex;justify-content:space-between;align-items:center;font-size:8.8pt;color:#737373;">
    <div style="display:flex;align-items:center;gap:8px;">
      ${buildCircularLogoSvg(24)}
      <strong style="color:#393747;">HotGraphic DISC</strong>
    </div>
    <div style="direction:ltr;">
      <a href="mailto:HotGraphic.KSA@gmail.com" style="color:#737373;text-decoration:none;">HotGraphic.KSA@gmail.com</a>
      &nbsp;·&nbsp;
      <a href="https://disc.hotgraphicksa.com" style="color:#F26F24;font-weight:700;text-decoration:none;">disc.hotgraphicksa.com</a>
    </div>
  </div>
</body>
</html>`;
}

/**
 * Build Executive HTML for 2-Person Team/Manager/Partner Match PDF
 */
export function buildMatchPdfHtml(r, { embedFonts = false } = {}) {
  const ar = (r.language || "ar") !== "en";
  const g = r.guide || {};
  const dateStr = new Date(r.generatedAt || Date.now()).toLocaleDateString(ar ? "ar-SA" : "en-US", {
    year: "numeric",
    month: "long",
    day: "numeric"
  });

  return `<!DOCTYPE html>
<html lang="${ar ? "ar" : "en"}" dir="${ar ? "rtl" : "ltr"}">
<head>
  <meta charset="UTF-8" />
  <title>HotGraphic DISC Match — ${esc(r.personA?.full_name)} & ${esc(r.personB?.full_name)}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@600;700;800&family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@600;700;800&family=Tajawal:wght@400;500;700;800&display=swap" rel="stylesheet" />
  <style>${sharedPdfCss(ar, `HotGraphic DISC Match · ${r.personA?.full_name || "A"} & ${r.personB?.full_name || "B"}`, { embedFonts })}</style>
</head>
<body>
  <section class="cover-page">
    ${buildGeometricCoverBackdropSvg()}
    <div class="cover-layer cover-top">
      <div class="cover-brand">
        ${buildCircularLogoSvg(32)}
        <span>HotGraphic DISC</span>
      </div>
      <div class="cover-domain"><a href="https://disc.hotgraphicksa.com" style="color:inherit;text-decoration:none;">disc.hotgraphicksa.com</a></div>
    </div>
    <div class="cover-layer cover-center">
      <div class="cover-accent-rule"></div>
      <div class="cover-kicker">${ar ? "دليل التوافق والتكيّف السلوكي بين شخصين" : "TWO-PERSON DISC SYNERGY & ADAPTABILITY GUIDE"}</div>
      <h1 class="cover-title">DISC Match</h1>
      <p class="cover-subtitle">${esc(g.headline || "")}</p>
    </div>
    <div class="cover-layer cover-bottom">
      <div class="cover-prepared">${esc(r.relationship_label || "")}</div>
      <div class="cover-recipient">${esc(r.personA?.full_name)} &amp; ${esc(r.personB?.full_name)}</div>
      <div class="cover-meta-row">
        <div><span class="cover-meta-lbl">${ar ? "الطرف الأول" : "Person A"}</span><strong>${esc(r.personA?.full_name)} (${esc(r.personA?.pattern)})</strong></div>
        <div><span class="cover-meta-lbl">${ar ? "الطرف الثاني" : "Person B"}</span><strong>${esc(r.personB?.full_name)} (${esc(r.personB?.pattern)})</strong></div>
        <div><span class="cover-meta-lbl">${ar ? "تاريخ الإصدار" : "Date"}</span><strong>${esc(dateStr)}</strong></div>
      </div>
    </div>
  </section>

  <div class="sec-block">
    <div class="sec-h sec-h-first">${ar ? "1. نظرة شاملة على التكامل ومصفوفة الوتيرة والأولوية" : "1. Synergy Overview & Pace/Priority Matrix"}</div>
    <div class="box"><p style="margin:0;">${esc(g.synergyOverview || "")}</p></div>
    <div class="box box-warn"><strong>⚡ ${esc(r.tension?.label || "")}:</strong> ${esc(r.tension?.summary || "")}</div>
    <div style="text-align:center;margin:10px 0;">${r.visuals?.wheelSvg || ""}</div>
  </div>

  <div class="sec-block page-break">
    <div class="sec-h sec-h-first">${ar ? "2. دليل التكيّف المتبادل بين الطرفين" : "2. Mutual Adaptation Playbook"}</div>
    <div class="grid-2">
      <div class="box box-do"><strong>● ${ar ? `كيف يتعامل ${r.personA.full_name} مع ${r.personB.full_name}:` : `How ${r.personA.full_name} Adapts to ${r.personB.full_name}:`}</strong><ul>${asList(g.howATreatsB).map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>
      <div class="box box-do"><strong>◆ ${ar ? `كيف يتعامل ${r.personB.full_name} مع ${r.personA.full_name}:` : `How ${r.personB.full_name} Adapts to ${r.personA.full_name}:`}</strong><ul>${asList(g.howBTreatsA).map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>
    </div>
  </div>

  <div class="sec-block">
    <div class="sec-h">${ar ? "3. مواقف الاختلاف الواقعية والحل الذكي" : "3. Realistic Friction Moments & Smart Fixes"}</div>
    ${(Array.isArray(g.frictionPoints) ? g.frictionPoints : [])
      .map(
        (f) => `<div class="action-card"><strong>${esc(f.trigger)}</strong><div style="color:#475569;margin:2px 0;">${esc(f.whyItHappens)}</div><div style="color:#15803d;font-weight:700;">✔ ${esc(f.smartFix)}</div></div>`
      )
      .join("")}
  </div>

  <div class="sec-block">
    <div class="sec-h">${ar ? "4. مكاسب الفريق القوي والنقاط العمياء المشتركة" : "4. Power Team Gains & Shared Blind Spots"}</div>
    <div class="grid-2">
      <div class="box"><strong>🌟 ${ar ? "مكاسب الفريق القوي معاً:" : "Power Team Gains:"}</strong><ul>${asList(g.powerTeamGains).map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>
      <div class="box box-warn"><strong>🔍 ${ar ? "نقاط عمياء مشتركة:" : "Shared Blind Spots:"}</strong><ul>${asList(g.sharedBlindSpots).map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>
    </div>
    <div class="box" style="background:#FFF5EE;border-color:#F26F24;"><strong>🏆 ${ar ? "الاتفاق الذهبي للعمل معاً:" : "Golden Working Agreement:"}</strong> ${esc(g.goldenAgreement || "")}</div>
  </div>

  <div style="margin-top:16px;padding-top:12px;border-top:1.5px solid #D1D1D1;display:flex;justify-content:space-between;align-items:center;font-size:8.8pt;color:#737373;">
    <div style="display:flex;align-items:center;gap:8px;">
      ${buildCircularLogoSvg(22)}
      <strong style="color:#393747;">HotGraphic DISC</strong>
    </div>
    <div style="direction:ltr;">
      <a href="https://disc.hotgraphicksa.com" style="color:#F26F24;font-weight:700;text-decoration:none;">disc.hotgraphicksa.com</a>
      &nbsp;·&nbsp;
      <a href="https://disc.hotgraphicksa.com/start" style="color:#393747;font-weight:700;text-decoration:none;">/start</a>
      &nbsp;·&nbsp;
      <a href="mailto:HotGraphic.KSA@gmail.com" style="color:#737373;text-decoration:none;">HotGraphic.KSA@gmail.com</a>
    </div>
  </div>
</body>
</html>`;
}

// Serialize Chromium PDF renders 1-at-a-time to keep Render Free Tier RAM safely under 512MB
let pdfRenderQueue = Promise.resolve();

/**
 * Render an executive A4 PDF Buffer via headless Chromium with 2-pass exact TOC page numbering.
 */
export function generateExecutivePdfBuffer(report) {
  const job = pdfRenderQueue.then(() => renderExecutivePdfInternal(report));
  pdfRenderQueue = job.catch(() => {});
  return job;
}

async function renderExecutivePdfInternal(report) {
  if (!report || typeof report !== "object") {
    throw new Error("Missing report payload for PDF export.");
  }

  const isMatch = report.reportType === "disc-match";
  const ar = (report.person?.language || report.language || "ar") !== "en";
  const html = isMatch ? buildMatchPdfHtml(report, { embedFonts: true }) : buildDiscPdfHtml(report, { embedFonts: true });

  const labelName = isMatch
    ? `${report.personA?.full_name || "A"} & ${report.personB?.full_name || "B"}`
    : `${report.person?.full_name || "Profile"} (${report.scoring?.combinedCode || "DISC"})`;

  const headerTemplate = `
    <div style="width:100%;font-family:'Janna LT','Basic Sans',Tajawal,Segoe UI,Arial,sans-serif;font-size:7.5pt;color:#737373;padding:0 13mm;display:flex;justify-content:space-between;align-items:center;border-bottom:0.5pt solid #D1D1D1;padding-bottom:3px;direction:${ar ? "rtl" : "ltr"};">
      <span style="font-weight:700;color:#393747;">HotGraphic DISC · ${esc(labelName)}</span>
      <span>${ar ? "التقرير التنفيذي المعتمد لتحليل الأنماط السلوكية" : "Executive Behavioral Styles Profile"}</span>
    </div>`;

  const footerTemplate = `
    <div style="width:100%;font-family:'Janna LT','Basic Sans',Tajawal,Segoe UI,Arial,sans-serif;font-size:7.5pt;color:#737373;padding:0 13mm;display:flex;justify-content:space-between;align-items:center;border-top:0.5pt solid #D1D1D1;padding-top:3px;direction:${ar ? "rtl" : "ltr"};">
      <span>disc.hotgraphicksa.com · HotGraphic</span>
      <span style="font-weight:700;color:#393747;">${ar ? "صفحة" : "Page"} <span class="pageNumber"></span> / <span class="totalPages"></span></span>
    </div>`;

  const launchOpts = await resolveBrowserLaunchOptions();
  const browser = await puppeteer.launch(launchOpts);

  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 794, height: 1123, deviceScaleFactor: 2 });
    await page.setContent(html, { waitUntil: "networkidle0", timeout: 25000 }).catch(async () => {
      // If external Google Fonts are slow/offline, still render cleanly with system fonts
      await page.setContent(html, { waitUntil: "domcontentloaded", timeout: 15000 });
    });
    await page.evaluate(() => document.fonts?.ready).catch(() => {});

    const pdfOpts = {
      format: "A4",
      printBackground: true,
      preferCSSPageSize: true,
      displayHeaderFooter: false
    };

    // Pass 1: Generate PDF to compute 100% exact real page numbers of every section anchor
    const pass1Bytes = await page.pdf(pdfOpts);
    const pass1Buf = Buffer.from(pass1Bytes);

    if (isMatch) {
      return { buffer: pass1Buf, pages: extractNamedDestPages(pass1Buf).totalPages };
    }

    const { totalPages, destPages } = extractNamedDestPages(pass1Buf);

    // Inject exact page numbers into TOC right before Pass 2
    if (Object.keys(destPages).length > 0) {
      await page.evaluate((map) => {
        document.querySelectorAll(".toc-pg[data-target]").forEach((el) => {
          const key = el.getAttribute("data-target");
          if (map[key]) el.textContent = String(map[key]);
        });
      }, destPages);

      const pass2Bytes = await page.pdf(pdfOpts);
      return { buffer: Buffer.from(pass2Bytes), pages: totalPages, tocPages: destPages };
    }

    return { buffer: pass1Buf, pages: totalPages, tocPages: destPages };
  } finally {
    await browser.close().catch(() => {});
  }
}
