/**
 * HotGraphic DISC — Branded Vector SVG Chart Generators
 * 1. Dual eGraphs SVG (Graph I Adapted vs. Graph II Natural with 50 midline + 4-digit codes)
 * 2. 8-Zone Behavioral Pattern Wheel SVG (plots ● Natural & ★ Adapted)
 * 3. 12 Behavioral Tendencies Horizontal Bar SVGs (Natural orange + Adapted purple + population box)
 * 4. Two-Person Team / Partner DISC Wheel SVG (Person A ● vs. Person B ◆)
 */

const COLORS = { D: "#DC2626", I: "#CA8A04", S: "#16A34A", C: "#2563EB" };

function esc(s) {
  return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

/**
 * 1. Dual Side-by-Side Bar Charts (Adapted Style Graph I + Natural Style Graph II)
 */
export function buildDualBarChartSvg(scoring, lang = "ar") {
  const ar = lang !== "en";
  const focusMap = {
    work: ar ? "التركيز: العمل" : "Focus: Work",
    social: ar ? "التركيز: اجتماعي" : "Focus: Social",
    family: ar ? "التركيز: الأسرة" : "Focus: Family"
  };

  function drawPanel(ox, title, sub, scores) {
    const chartTop = 58;
    const chartH = 200;
    const barW = 44;
    const gap = 22;
    const startX = ox + 52;
    const gridLines = [0, 20, 40, 50, 60, 80, 100].map((v) => {
      const y = chartTop + chartH - (v / 100) * chartH;
      const isMid = v === 50;
      return `
        <line x1="${ox + 38}" y1="${y}" x2="${ox + 305}" y2="${y}" stroke="${isMid ? "#393747" : "#D1D1D1"}" stroke-width="${isMid ? "2" : "1"}" ${isMid ? 'stroke-dasharray="4,3"' : ""}/>
        <text x="${ox + 32}" y="${y + 4}" text-anchor="end" font-size="10" font-weight="${isMid ? "800" : "500"}" fill="${isMid ? "#393747" : "#737373"}">${v}</text>`;
    }).join("");

    const bars = ["D", "I", "S", "C"].map((k, i) => {
      const val = scores[k] || 0;
      const x = startX + i * (barW + gap);
      const h = Math.max(4, (val / 100) * chartH);
      const y = chartTop + chartH - h;
      return `
        <rect x="${x}" y="${y}" width="${barW}" height="${h}" rx="6" fill="${COLORS[k]}"/>
        <text x="${x + barW / 2}" y="${y - 6}" text-anchor="middle" font-size="12" font-weight="800" fill="#393747">${val}</text>
        <text x="${x + barW / 2}" y="${chartTop + chartH + 20}" text-anchor="middle" font-size="15" font-weight="800" fill="${COLORS[k]}">${k}</text>`;
    }).join("");

    return `
      <rect x="${ox}" y="8" width="325" height="304" rx="14" fill="#FFFFFF" stroke="#D1D1D1" stroke-width="1.5"/>
      <text x="${ox + 162}" y="30" text-anchor="middle" font-size="14" font-weight="800" fill="#393747" font-family="Janna LT, Basic Sans Heavy, Cairo, sans-serif">${esc(title)}</text>
      <text x="${ox + 162}" y="47" text-anchor="middle" font-size="11.5" font-weight="700" fill="#F26F24" font-family="Janna LT, Basic Sans, Tajawal, sans-serif">${esc(sub)}</text>
      ${gridLines}
      ${bars}
    `;
  }

  const leftPanel = drawPanel(
    14,
    ar ? "الرسم الأول: النمط المتكيّف (في العمل)" : "Graph I: Adapted Style (Public)",
    `${scoring.adaptedPattern} (${scoring.adaptedCode4}) · ${focusMap[scoring.focus] || ""}`,
    scoring.adapted
  );
  const rightPanel = drawPanel(
    361,
    ar ? "الرسم الثاني: النمط الفطري (الطبيعي)" : "Graph II: Natural Style (Core)",
    `${scoring.naturalPattern} (${scoring.naturalCode4}) · ${ar ? "تحت الضغط والراحة" : "Instinctive & Under Stress"}`,
    scoring.natural
  );

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 700 322" role="img" aria-label="HotGraphic DISC Dual eGraphs" style="width:100%;max-width:700px;height:auto;display:block;margin:0 auto;direction:ltr;">
    <rect width="700" height="322" rx="16" fill="#F8F8F8"/>
    ${leftPanel}
    ${rightPanel}
  </svg>`;
}

/**
 * 2. 8-Zone Behavioral Pattern Wheel SVG plotting Natural (●) & Adapted (★)
 */
export function buildWheelSvg(scoring, lang = "ar") {
  const ar = lang !== "en";
  const cx = 230, cy = 195, R = 132;

  function plot(pt) {
    return {
      x: (cx + pt.x * (R - 18)).toFixed(1),
      y: (cy - pt.y * (R - 18)).toFixed(1)
    };
  }
  const nat = plot(scoring.wheelNatural);
  const adp = plot(scoring.wheelAdapted);

  // Build 5-point star path around Adapted point
  const sx = Number(adp.x), sy = Number(adp.y);
  const starPts = [];
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? 11 : 5;
    const a = (i * 36 - 90) * (Math.PI / 180);
    starPts.push(`${(sx + r * Math.cos(a)).toFixed(1)},${(sy + r * Math.sin(a)).toFixed(1)}`);
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 460 398" role="img" aria-label="DISC Behavioral Pattern Wheel" style="width:100%;max-width:460px;height:auto;display:block;margin:0 auto;direction:ltr;">
    <rect width="460" height="398" rx="16" fill="#FFFFFF" stroke="#D1D1D1" stroke-width="1.5"/>
    <!-- 4 Colored Quadrant Arcs -->
    <path d="M ${cx} ${cy} L ${cx - R} ${cy} A ${R} ${R} 0 0 1 ${cx} ${cy - R} Z" fill="#EFF6FF"/>
    <path d="M ${cx} ${cy} L ${cx} ${cy - R} A ${R} ${R} 0 0 1 ${cx + R} ${cy} Z" fill="#FEF2F2"/>
    <path d="M ${cx} ${cy} L ${cx + R} ${cy} A ${R} ${R} 0 0 1 ${cx} ${cy + R} Z" fill="#FEFCE8"/>
    <path d="M ${cx} ${cy} L ${cx} ${cy + R} A ${R} ${R} 0 0 1 ${cx - R} ${cy} Z" fill="#F0FDF4"/>
    <!-- Colored Outer Ring -->
    <path d="M ${cx - R} ${cy} A ${R} ${R} 0 0 1 ${cx} ${cy - R}" fill="none" stroke="#2563EB" stroke-width="11"/>
    <path d="M ${cx} ${cy - R} A ${R} ${R} 0 0 1 ${cx + R} ${cy}" fill="none" stroke="#DC2626" stroke-width="11"/>
    <path d="M ${cx + R} ${cy} A ${R} ${R} 0 0 1 ${cx} ${cy + R}" fill="none" stroke="#CA8A04" stroke-width="11"/>
    <path d="M ${cx} ${cy + R} A ${R} ${R} 0 0 1 ${cx - R} ${cy}" fill="none" stroke="#16A34A" stroke-width="11"/>
    <!-- Concentric Intensity Circles -->
    <circle cx="${cx}" cy="${cy}" r="${R * 0.35}" fill="none" stroke="#D1D1D1" stroke-dasharray="3,3"/>
    <circle cx="${cx}" cy="${cy}" r="${R * 0.68}" fill="none" stroke="#D1D1D1" stroke-dasharray="3,3"/>
    <line x1="${cx - R}" y1="${cy}" x2="${cx + R}" y2="${cy}" stroke="#737373" stroke-width="1.2"/>
    <line x1="${cx}" y1="${cy - R}" x2="${cx}" y2="${cy + R}" stroke="#737373" stroke-width="1.2"/>
    <!-- Quadrant Letters -->
    <text x="${cx - 105}" y="${cy - 98}" text-anchor="middle" font-size="24" font-weight="900" fill="#2563EB">C</text>
    <text x="${cx + 105}" y="${cy - 98}" text-anchor="middle" font-size="24" font-weight="900" fill="#DC2626">D</text>
    <text x="${cx + 105}" y="${cy + 114}" text-anchor="middle" font-size="24" font-weight="900" fill="#CA8A04">I</text>
    <text x="${cx - 105}" y="${cy + 114}" text-anchor="middle" font-size="24" font-weight="900" fill="#16A34A">S</text>
    <!-- Axis Labels -->
    <text x="${cx}" y="30" text-anchor="middle" font-size="11.5" font-weight="800" fill="#393747" font-family="Janna LT, Basic Sans Heavy, Tajawal, sans-serif">${ar ? "المهام والمعايير (متحفظ)" : "TASK-ORIENTED · GUARDED"}</text>
    <text x="${cx}" y="354" text-anchor="middle" font-size="11.5" font-weight="800" fill="#393747" font-family="Janna LT, Basic Sans Heavy, Tajawal, sans-serif">${ar ? "الناس والعلاقات (منفتح)" : "PEOPLE-ORIENTED · OPEN"}</text>
    <text x="16" y="${cy - 8}" text-anchor="start" font-size="10.5" font-weight="700" fill="#737373" font-family="Janna LT, Basic Sans, Tajawal, sans-serif">${ar ? "وتيرة هادئة" : "SLOWER"}</text>
    <text x="16" y="${cy + 10}" text-anchor="start" font-size="10.5" font-weight="700" fill="#737373" font-family="Janna LT, Basic Sans, Tajawal, sans-serif">${ar ? "غير مباشر" : "INDIRECT"}</text>
    <text x="444" y="${cy - 8}" text-anchor="end" font-size="10.5" font-weight="700" fill="#737373" font-family="Janna LT, Basic Sans, Tajawal, sans-serif">${ar ? "وتيرة سريعة" : "FASTER"}</text>
    <text x="444" y="${cy + 10}" text-anchor="end" font-size="10.5" font-weight="700" fill="#737373" font-family="Janna LT, Basic Sans, Tajawal, sans-serif">${ar ? "مباشر" : "DIRECT"}</text>
    <!-- Shift connector line -->
    <line x1="${nat.x}" y1="${nat.y}" x2="${adp.x}" y2="${adp.y}" stroke="#393747" stroke-width="2" stroke-dasharray="4,3"/>
    <!-- Natural Style ● -->
    <circle cx="${nat.x}" cy="${nat.y}" r="9" fill="#393747" stroke="#FFFFFF" stroke-width="2.5"/>
    <!-- Adapted Style ★ -->
    <polygon points="${starPts.join(" ")}" fill="#F26F24" stroke="#FFFFFF" stroke-width="1.5"/>
    <!-- Legend -->
    <circle cx="110" cy="378" r="6" fill="#393747"/>
    <text x="122" y="382" font-size="11.5" font-weight="700" fill="#393747" font-family="Janna LT, Basic Sans, Tajawal, sans-serif">${ar ? `الفطري (${scoring.naturalPattern})` : `Natural (${scoring.naturalPattern})`}</text>
    <text x="255" y="383" font-size="15" fill="#F26F24">★</text>
    <text x="272" y="382" font-size="11.5" font-weight="700" fill="#F26F24" font-family="Janna LT, Basic Sans, Tajawal, sans-serif">${ar ? `المتكيّف (${scoring.adaptedPattern})` : `Adapted (${scoring.adaptedPattern})`}</text>
  </svg>`;
}

/**
 * 3. Single Horizontal Dual-Bar SVG for one of the 12 Behavioral Tendencies
 */
export function buildTendencyBarSvg(t, lang = "ar") {
  const ar = lang !== "en";
  const mid = 140;
  const maxHalf = 118;
  const natW = Math.max(6, (Math.abs(t.natural.score) / 100) * maxHalf);
  const natX = t.natural.score >= 0 ? mid : mid - natW;
  const adpW = Math.max(6, (Math.abs(t.adapted.score) / 100) * maxHalf);
  const adpX = t.adapted.score >= 0 ? mid : mid - adpW;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 76" style="width:100%;max-width:280px;height:auto;display:block;direction:ltr;">
    <text x="6" y="13" font-size="9.5" font-weight="700" fill="#737373" font-family="Janna LT, Basic Sans, Tajawal, sans-serif">${esc(ar ? t.leftAr : t.leftEn)}</text>
    <text x="274" y="13" text-anchor="end" font-size="9.5" font-weight="700" fill="#737373" font-family="Janna LT, Basic Sans, Tajawal, sans-serif">${esc(ar ? t.rightAr : t.rightEn)}</text>
    <rect x="6" y="20" width="268" height="44" rx="7" fill="#F8F8F8" stroke="#D1D1D1"/>
    <!-- Typical population 68% zone -->
    <rect x="${mid - 30}" y="27" width="60" height="30" rx="3" fill="rgba(37,99,235,0.08)" stroke="#2563EB" stroke-width="1" stroke-dasharray="3,2"/>
    <line x1="${mid}" y1="20" x2="${mid}" y2="64" stroke="#393747" stroke-width="1.5"/>
    <!-- Natural bar (HotGraphic Orange) -->
    <rect x="${natX.toFixed(1)}" y="25" width="${natW.toFixed(1)}" height="14" rx="3" fill="#F26F24"/>
    <!-- Adapted bar (HotGraphic Charcoal-Purple) -->
    <rect x="${adpX.toFixed(1)}" y="44" width="${adpW.toFixed(1)}" height="14" rx="3" fill="#393747"/>
    <text x="6" y="74" font-size="8.5" font-weight="700" fill="#F26F24">■ ${ar ? "فطري" : "Natural"} (${t.natural.band})</text>
    <text x="274" y="74" text-anchor="end" font-size="8.5" font-weight="700" fill="#393747">■ ${ar ? "متكيّف" : "Adapted"} (${t.adapted.band})</text>
  </svg>`;
}

/**
 * 4. Two-Person Team / Partner DISC Wheel SVG (Person A ● vs. Person B ◆)
 */
export function buildMatchWheelSvg({ nameA, styleA, pointA, nameB, styleB, pointB, lang = "ar" }) {
  const ar = lang !== "en";
  const cx = 230, cy = 185, R = 126;
  const pA = { x: (cx + pointA.x * (R - 18)).toFixed(1), y: (cy - pointA.y * (R - 18)).toFixed(1) };
  const pB = { x: (cx + pointB.x * (R - 18)).toFixed(1), y: (cy - pointB.y * (R - 18)).toFixed(1) };
  const bx = Number(pB.x), by = Number(pB.y);
  const diamond = `${bx},${by - 10} ${bx + 10},${by} ${bx},${by + 10} ${bx - 10},${by}`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 460 385" role="img" aria-label="Two-Person DISC Compatibility Wheel" style="width:100%;max-width:460px;height:auto;display:block;margin:0 auto;direction:ltr;">
    <rect width="460" height="385" rx="16" fill="#FFFFFF" stroke="#D1D1D1" stroke-width="1.5"/>
    <path d="M ${cx} ${cy} L ${cx - R} ${cy} A ${R} ${R} 0 0 1 ${cx} ${cy - R} Z" fill="#EFF6FF"/>
    <path d="M ${cx} ${cy} L ${cx} ${cy - R} A ${R} ${R} 0 0 1 ${cx + R} ${cy} Z" fill="#FEF2F2"/>
    <path d="M ${cx} ${cy} L ${cx + R} ${cy} A ${R} ${R} 0 0 1 ${cx} ${cy + R} Z" fill="#FEFCE8"/>
    <path d="M ${cx} ${cy} L ${cx} ${cy + R} A ${R} ${R} 0 0 1 ${cx - R} ${cy} Z" fill="#F0FDF4"/>
    <path d="M ${cx - R} ${cy} A ${R} ${R} 0 0 1 ${cx} ${cy - R}" fill="none" stroke="#2563EB" stroke-width="10"/>
    <path d="M ${cx} ${cy - R} A ${R} ${R} 0 0 1 ${cx + R} ${cy}" fill="none" stroke="#DC2626" stroke-width="10"/>
    <path d="M ${cx + R} ${cy} A ${R} ${R} 0 0 1 ${cx} ${cy + R}" fill="none" stroke="#CA8A04" stroke-width="10"/>
    <path d="M ${cx} ${cy + R} A ${R} ${R} 0 0 1 ${cx - R} ${cy}" fill="none" stroke="#16A34A" stroke-width="10"/>
    <line x1="${cx - R}" y1="${cy}" x2="${cx + R}" y2="${cy}" stroke="#737373" stroke-width="1.2"/>
    <line x1="${cx}" y1="${cy - R}" x2="${cx}" y2="${cy + R}" stroke="#737373" stroke-width="1.2"/>
    <text x="${cx - 100}" y="${cy - 92}" text-anchor="middle" font-size="22" font-weight="900" fill="#2563EB">C</text>
    <text x="${cx + 100}" y="${cy - 92}" text-anchor="middle" font-size="22" font-weight="900" fill="#DC2626">D</text>
    <text x="${cx + 100}" y="${cy + 108}" text-anchor="middle" font-size="22" font-weight="900" fill="#CA8A04">I</text>
    <text x="${cx - 100}" y="${cy + 108}" text-anchor="middle" font-size="22" font-weight="900" fill="#16A34A">S</text>
    <text x="${cx}" y="28" text-anchor="middle" font-size="11" font-weight="800" fill="#393747" font-family="Janna LT, Basic Sans Heavy, Tajawal, sans-serif">${ar ? "المهام والمعايير" : "TASK-ORIENTED"}</text>
    <text x="${cx}" y="336" text-anchor="middle" font-size="11" font-weight="800" fill="#393747" font-family="Janna LT, Basic Sans Heavy, Tajawal, sans-serif">${ar ? "الناس والعلاقات" : "PEOPLE-ORIENTED"}</text>
    <line x1="${pA.x}" y1="${pA.y}" x2="${pB.x}" y2="${pB.y}" stroke="#F26F24" stroke-width="2.5" stroke-dasharray="5,4"/>
    <circle cx="${pA.x}" cy="${pA.y}" r="10" fill="#393747" stroke="#FFFFFF" stroke-width="2.5"/>
    <polygon points="${diamond}" fill="#F26F24" stroke="#FFFFFF" stroke-width="2"/>
    <circle cx="72" cy="364" r="6" fill="#393747"/>
    <text x="84" y="368" font-size="11.5" font-weight="700" fill="#393747" font-family="Janna LT, Basic Sans, Tajawal, sans-serif">${esc(nameA)} (${esc(styleA)})</text>
    <text x="248" y="369" font-size="14" fill="#F26F24">◆</text>
    <text x="264" y="368" font-size="11.5" font-weight="700" fill="#F26F24" font-family="Janna LT, Basic Sans, Tajawal, sans-serif">${esc(nameB)} (${esc(styleB)})</text>
  </svg>`;
}
