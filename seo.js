/**
 * HotGraphic DISC — Visual & Interactive SEO Content Engine
 * - 4 Core DISC Style Guides (/style/d, /style/i, /style/s, /style/c) in AR & EN
 * - Articles Hub (/articles & /articles/:slug) with Hero SVG, 4-Quadrant Visual Infographic,
 *   click-to-reveal <details class="faq-item"> accordions + FAQPage JSON-LD + internal linking
 * - Live Gemini 3.5 Flash DISC SEO Article Generator (fast 3-pool failover, 8192 max tokens, preserveSlug)
 * - /llms.txt & /sitemap.xml
 */

import { CORE_STYLES, STYLE_ARCHETYPES } from "./disc-data.js";

function esc(s) {
  return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function slugify(text) {
  return String(text || "").toLowerCase().trim().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "") || `disc-article-${Date.now().toString(36)}`;
}

function buildDiscHeroSvg(title, focusStyle = "", ar = true) {
  const shortTitle = esc(String(title || "").slice(0, 62));
  const sub = ar
    ? "دليل HotGraphic التنفيذي لتحليل السلوك المهني والقيادة (DISC)"
    : "HotGraphic Executive DISC Behavioral & Leadership Guide";
  const badgeColor = CORE_STYLES[focusStyle]?.color || "#F24F26";

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 820 205" role="img" aria-label="${shortTitle}" style="width:100%;height:auto;border-radius:14px;display:block;margin:14px 0 22px;direction:ltr;">
    <defs><linearGradient id="discHeroG" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#1e293b"/><stop offset="100%" stop-color="#0f172a"/></linearGradient></defs>
    <rect width="820" height="205" rx="14" fill="url(#discHeroG)"/>
    <rect x="0" y="197" width="820" height="8" rx="4" fill="${badgeColor}"/>
    <!-- 4 DISC Quadrant Emblem -->
    <g transform="translate(115, 100)">
      <path d="M 0 0 L -56 0 A 56 56 0 0 1 0 -56 Z" fill="#2563EB"/>
      <path d="M 0 0 L 0 -56 A 56 56 0 0 1 56 0 Z" fill="#DC2626"/>
      <path d="M 0 0 L 56 0 A 56 56 0 0 1 0 56 Z" fill="#EAB308"/>
      <path d="M 0 0 L 0 56 A 56 56 0 0 1 -56 0 Z" fill="#16A34A"/>
      <circle cx="0" cy="0" r="24" fill="#0f172a" stroke="#ffffff" stroke-width="2.5"/>
      <text x="0" y="7" text-anchor="middle" fill="#ffffff" font-size="20" font-weight="900">${esc(focusStyle || "DISC")}</text>
      <text x="-30" y="-22" text-anchor="middle" fill="#ffffff" font-size="13" font-weight="800">C</text>
      <text x="30" y="-22" text-anchor="middle" fill="#ffffff" font-size="13" font-weight="800">D</text>
      <text x="30" y="34" text-anchor="middle" fill="#111827" font-size="13" font-weight="800">I</text>
      <text x="-30" y="34" text-anchor="middle" fill="#ffffff" font-size="13" font-weight="800">S</text>
    </g>
    <rect x="210" y="38" width="175" height="26" rx="13" fill="rgba(242,79,38,0.2)" stroke="#F24F26" stroke-width="1"/>
    <text x="297" y="55" text-anchor="middle" fill="#ffb199" font-size="11.5" font-weight="700" font-family="Tajawal, Segoe UI, sans-serif">HotGraphic DISC Guide</text>
    <text x="210" y="102" fill="#ffffff" font-size="18" font-weight="800" font-family="Tajawal, Segoe UI, sans-serif">${shortTitle}</text>
    <text x="210" y="136" fill="#cbd5e1" font-size="13" font-family="Tajawal, Segoe UI, sans-serif">${esc(sub)}</text>
    <text x="210" y="168" fill="#F24F26" font-size="12" font-weight="700" font-family="Tajawal, Segoe UI, sans-serif">${ar ? "النمط المتكيّف · النمط الفطري · 12 ميلاً سلوكياً · توافق فرق العمل" : "Adapted vs Natural Graphs · 12 Behavioral Tendencies · Team Match"}</text>
  </svg>`;
}

function buildDiscVisualBox(ar = true) {
  return `<figure class="visual-box">
    <div class="visual-head">${ar ? "📊 ملخص بصري سريع: الأنماط الأربعة في نموذج DISC" : "📊 Quick Visual Guide: The 4 DISC Behavioral Styles"}</div>
    <div class="el-grid">
      <a class="el-card" style="border-top-color:#DC2626;text-decoration:none;" href="/style/d${ar ? "" : "?lang=en"}"><strong>🔴 D · ${ar ? "الحازم القيادي" : "Dominance"}</strong><small>${ar ? "سريع + مهام · حسم ونتائج وتحديات" : "Fast + Task · Results, speed & control"}</small></a>
      <a class="el-card" style="border-top-color:#EAB308;text-decoration:none;" href="/style/i${ar ? "" : "?lang=en"}"><strong>🟡 I · ${ar ? "المؤثر الاجتماعي" : "Influence"}</strong><small>${ar ? "سريع + علاقات · إلهام وإقناع وتفاؤل" : "Fast + People · Energy, persuasion & warmth"}</small></a>
      <a class="el-card" style="border-top-color:#16A34A;text-decoration:none;" href="/style/s${ar ? "" : "?lang=en"}"><strong>🟢 S · ${ar ? "الثابت الداعم" : "Steadiness"}</strong><small>${ar ? "هادئ + علاقات · صبر واستقرار وفريق" : "Steady + People · Calm loyalty & teamwork"}</small></a>
      <a class="el-card" style="border-top-color:#2563EB;text-decoration:none;" href="/style/c${ar ? "" : "?lang=en"}"><strong>🔵 C · ${ar ? "الدقيق التحليلي" : "Conscientiousness"}</strong><small>${ar ? "هادئ + مهام · دقة ومعايير ومنطق" : "Steady + Task · Precision, data & quality"}</small></a>
    </div>
  </figure>`;
}

function extractFaqSchema(html) {
  const items = [];
  const rx = /<details[^>]*class="[^"]*faq-item[^"]*"[^>]*>[\s\S]*?<summary[^>]*>([\s\S]*?)<\/summary>([\s\S]*?)<\/details>/gi;
  let m;
  while ((m = rx.exec(String(html || ""))) !== null) {
    const q = m[1].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    const a = m[2].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    if (q.length > 5 && a.length > 10) {
      items.push({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } });
    }
  }
  return items;
}

function renderShell({ title, description, canonical, lang = "ar", schemaJson, faqItems = [], bodyHtml }) {
  const ar = lang !== "en";
  const schemas = [];
  if (schemaJson) schemas.push(schemaJson);
  if (faqItems.length) schemas.push({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqItems });

  return `<!DOCTYPE html>
<html lang="${ar ? "ar" : "en"}" dir="${ar ? "rtl" : "ltr"}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}" />
  <link rel="canonical" href="${esc(canonical)}" />
  <link rel="icon" href="/favicon.ico" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(description)}" />
  <meta property="og:url" content="${esc(canonical)}" />
  <link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@600;700;800&family=Tajawal:wght@400;500;700;800&display=swap" rel="stylesheet" />
  ${schemas.map((s) => `<script type="application/ld+json">${JSON.stringify(s)}</script>`).join("\n")}
  <style>
    :root { --orange:#F24F26; --navy:#1e293b; --slate:#64748b; --bg:#f8fafc; --border:#e2e8f0; }
    * { box-sizing:border-box; }
    body { margin:0; background:var(--bg); color:var(--navy); font-family:${ar ? '"Tajawal",sans-serif' : '"Montserrat",sans-serif'}; line-height:1.85; }
    .topbar { background:var(--navy); color:#fff; border-bottom:4px solid var(--orange); padding:14px 22px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px; }
    .topbar a { color:#fff; text-decoration:none; font-weight:700; }
    .nav-links { display:flex; gap:14px; align-items:center; flex-wrap:wrap; font-size:0.9rem; }
    .nav-cta { background:var(--orange); padding:7px 15px; border-radius:999px; }
    .wrap { max-width:920px; margin:26px auto; padding:0 16px 50px; }
    .card { background:#fff; border:1px solid var(--border); border-radius:18px; padding:28px 30px; box-shadow:0 6px 24px rgba(15,23,42,0.06); }
    h1 { margin:0 0 12px; font-size:1.72rem; line-height:1.38; font-weight:800; }
    h2 { margin:26px 0 12px; font-size:1.25rem; border-bottom:2px solid #f1f5f9; padding-bottom:6px; font-weight:800; }
    h3 { color:var(--orange); margin:16px 0 6px; font-size:1.05rem; }
    a.inline-link { color:var(--orange); font-weight:700; text-decoration:underline; }
    .visual-box { margin:22px 0; background:#f8fafc; border:1.5px solid var(--border); border-radius:14px; padding:16px; }
    .visual-head { font-weight:800; margin-bottom:12px; }
    .el-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(175px,1fr)); gap:10px; }
    .el-card { background:#fff; border:1px solid var(--border); border-top:4px solid var(--orange); border-radius:10px; padding:10px 12px; color:var(--navy); display:block; }
    .el-card small { display:block; color:var(--slate); font-size:0.78rem; margin-top:4px; line-height:1.5; }
    .highlight-box { margin:18px 0; padding:14px 18px; border-radius:12px; background:#fff7ed; border-inline-start:4px solid var(--orange); }
    .tip-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(220px,1fr)); gap:12px; margin:16px 0; }
    .tip-card { background:#f8fafc; border:1px solid var(--border); border-radius:12px; padding:14px; }
    .faq-list { display:flex; flex-direction:column; gap:10px; margin:16px 0; }
    details.faq-item { background:#fff; border:1.5px solid var(--border); border-radius:12px; overflow:hidden; }
    details.faq-item[open] { border-color:var(--orange); }
    details.faq-item summary { list-style:none; cursor:pointer; padding:14px 16px; font-weight:800; display:flex; justify-content:space-between; align-items:center; gap:10px; }
    details.faq-item summary::-webkit-details-marker { display:none; }
    details.faq-item summary::after { content:"▾"; color:var(--orange); transition:transform 0.2s; }
    details.faq-item[open] summary::after { transform:rotate(180deg); }
    .faq-ans { padding:0 16px 14px; color:#334155; font-size:0.94rem; }
    .cta-box { margin-top:26px; background:linear-gradient(135deg,#1e293b,#0f172a); color:#fff; border-radius:16px; padding:22px; text-align:center; }
    .cta-btn { display:inline-block; background:var(--orange); color:#fff; text-decoration:none; font-weight:800; padding:11px 22px; border-radius:10px; margin:6px; }
  </style>
</head>
<body>
  <header class="topbar">
    <a href="/">HotGraphic DISC</a>
    <nav class="nav-links">
      <a href="/">${ar ? "اختبار DISC الـ24 سؤالاً" : "24-Q DISC Test"}</a>
      <a href="/?tab=match">${ar ? "توافق فريق العمل" : "Team Match"}</a>
      <a href="/articles">${ar ? "المقالات والأدلة" : "Guides"}</a>
      <a class="nav-cta" href="/">${ar ? "ابدأ اختبارك المجاني" : "Start Free Test"}</a>
    </nav>
  </header>
  <main class="wrap"><article class="card">${bodyHtml}</article></main>
</body>
</html>`;
}

export function renderStyleGuidePage(styleKey, lang = "ar", baseUrl = "https://disc.hotgraphicksa.com") {
  const k = String(styleKey || "").toUpperCase();
  const s = CORE_STYLES[k];
  if (!s) return null;
  const ar = lang !== "en";
  const d = s[ar ? "ar" : "en"];
  const title = ar ? `دليل نمط ${k} (${d.name}) في تحليل DISC — الصفات والتواصل والقيادة` : `DISC Style ${k} (${d.name}) — Complete Workplace & Leadership Guide`;
  const description = ar ? `تعرف على صفات نمط ${k} (${d.name}) في اختبار DISC: نقاط القوة، التعامل في العمل والمبيعات والتعلم، وكيفية التواصل الفعال معه.` : `Understand DISC Style ${k} (${d.name}): core strengths, needs, fears, and how to adapt in work, sales, social, and learning settings.`;

  const faqHtml = ar
    ? `<div class="faq-list">
        <details class="faq-item" open><summary>ما أبرز نقطة قوة لدى نمط ${k} (${d.name})؟</summary><div class="faq-ans">${esc(d.strength)}، مع تركيز أساسي على ${esc(d.focus)}.</div></details>
        <details class="faq-item"><summary>كيف أتواصل بنجاح مع شخص نمطه ${k} في العمل أو المبيعات؟</summary><div class="faq-ans">${esc(d.inSales.join(" · "))}</div></details>
        <details class="faq-item"><summary>كيف أكتشف نمطي الدقيق (الفطري والمتكيّف) في DISC؟</summary><div class="faq-ans">يمكنك إكمال <a class="inline-link" href="/">اختبار HotGraphic DISC من 24 سؤالاً</a> خلال 5 دقائق والحصول على تقريرك الفطري والمتكيّف + 12 ميلاً سلوكياً مجاناً لأول تقريرين!</div></details>
      </div>`
    : `<div class="faq-list">
        <details class="faq-item" open><summary>What is the core strength of a High ${k} (${d.name}) style?</summary><div class="faq-ans">${esc(d.strength)}, focused primarily on ${esc(d.focus)}.</div></details>
        <details class="faq-item"><summary>How should I communicate with a ${k} style in work or sales?</summary><div class="faq-ans">${esc(d.inSales.join(" · "))}</div></details>
        <details class="faq-item"><summary>How can I discover my exact Adapted & Natural DISC graphs?</summary><div class="faq-ans">Take the <a class="inline-link" href="/">24-question HotGraphic DISC Assessment</a> in 5 minutes and get both graphs + 12 behavioral tendencies with 2 free reports on Google Sign-In!</div></details>
      </div>`;

  const bodyHtml = `
    <h1>${esc(title)}</h1>
    ${buildDiscHeroSvg(title, k, ar)}
    <div class="highlight-box"><strong>${ar ? "الملخص التنفيذي:" : "Executive Snapshot:"}</strong> ${esc(d.short)} · ${esc(d.pace)} · ${esc(d.priority)} · ${ar ? "التركيز:" : "Focus:"} ${esc(d.focus)}.</div>
    <div class="tip-grid">
      <div class="tip-card"><strong>${ar ? "الاحتياجات الأساسية" : "Core Needs"}</strong><p>${esc(d.needs)}</p></div>
      <div class="tip-card"><strong>${ar ? "أبرز المخاوف" : "Core Fears"}</strong><p>${esc(d.fears)}</p></div>
      <div class="tip-card"><strong>${ar ? "نقطة القوة" : "Personal Strength"}</strong><p>${esc(d.strength)}</p></div>
      <div class="tip-card"><strong>${ar ? "عند المبالغة في القوة" : "When Overextended"}</strong><p>${esc(d.overextended)}</p></div>
    </div>
    <h2>${ar ? "التكيّف العملي في 4 بيئات" : "Adapting Across 4 Arenas"}</h2>
    <div class="tip-grid">
      <div class="tip-card"><strong>💼 ${ar ? "في العمل" : "At Work"}</strong><ul>${d.atWork.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>
      <div class="tip-card"><strong>🤝 ${ar ? "في المبيعات والعملاء" : "Sales & Service"}</strong><ul>${d.inSales.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>
      <div class="tip-card"><strong>☕ ${ar ? "اجتماعياً" : "Social Settings"}</strong><ul>${d.inSocial.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>
      <div class="tip-card"><strong>📚 ${ar ? "في التعلم" : "Learning"}</strong><ul>${d.inLearning.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>
    </div>
    ${buildDiscVisualBox(ar)}
    <h2>${ar ? "الأسئلة الشائعة (اضغط لعرض الإجابة)" : "Frequently Asked Questions (Click to Reveal)"}</h2>
    ${faqHtml}
    <div class="cta-box">
      <h2 style="color:#fff;border:none;margin-top:0;">${ar ? "اكتشف نمطك الفطري والمتكيّف الآن" : "Discover Your Adapted & Natural DISC Profile"}</h2>
      <a class="cta-btn" href="/">${ar ? "ابدأ اختبار الـ24 سؤالاً مجاناً" : "Take the 24-Question Test Free"}</a>
      <a class="cta-btn" style="background:#334155;" href="/?tab=match">${ar ? "اختبر توافق فريق العمل" : "Try Team Compatibility Match"}</a>
    </div>`;

  return renderShell({
    title,
    description,
    canonical: `${baseUrl}/style/${k.toLowerCase()}${ar ? "" : "?lang=en"}`,
    lang,
    schemaJson: { "@context": "https://schema.org", "@type": "Article", headline: title, description },
    faqItems: extractFaqSchema(faqHtml),
    bodyHtml
  });
}

export function renderArticlesHubPage(articles = [], baseUrl = "https://disc.hotgraphicksa.com") {
  const bodyHtml = `
    <h1>أدلة ومقالات تحليل الشخصية المهني DISC — HotGraphic</h1>
    ${buildDiscHeroSvg("مكتبة HotGraphic لتحليل السلوك المهني وفرق العمل (DISC)", "", true)}
    ${buildDiscVisualBox(true)}
    <h2>المقالات والأدلة المنشورة (${articles.length})</h2>
    <div class="tip-grid">
      ${articles.length ? articles.map((a) => `
        <a class="tip-card" href="/articles/${encodeURIComponent(a.slug)}" style="text-decoration:none;color:inherit;">
          <strong style="color:#F24F26;">${esc(a.title)}</strong>
          <p style="font-size:0.86rem;color:#475569;">${esc(a.meta_description || "")}</p>
        </a>`).join("") : `<p>استكشف أدلة الأنماط الأربعة أعلاه (D / I / S / C) أو ابدأ <a class="inline-link" href="/">اختبار DISC من 24 سؤالاً</a> مجاناً!</p>`}
    </div>`;
  return renderShell({
    title: "أدلة ومقالات اختبار DISC وتحليل السلوك المهني | HotGraphic DISC",
    description: "اكتشف أدلة أنماط DISC الأربعة (D, I, S, C) ومقالات تطوير القيادة وفرق العمل والتواصل الفعال من HotGraphic.",
    canonical: `${baseUrl}/articles`,
    lang: "ar",
    bodyHtml
  });
}

export function renderSingleArticlePage(article, baseUrl = "https://disc.hotgraphicksa.com", allArticles = []) {
  const ar = article.language !== "en";
  const faqItems = extractFaqSchema(article.body_html);
  const related = (allArticles || []).filter((a) => a.slug !== article.slug).slice(0, 4);
  const bodyHtml = `
    <h1>${esc(article.title)}</h1>
    ${buildDiscHeroSvg(article.title, "", ar)}
    ${article.body_html}
    ${buildDiscVisualBox(ar)}
    ${related.length ? `<h2>${ar ? "مقالات ذات صلة" : "Related Guides"}</h2><div class="tip-grid">${related.map((r) => `<a class="tip-card" href="/articles/${encodeURIComponent(r.slug)}" style="text-decoration:none;color:inherit;"><strong>${esc(r.title)} ↗</strong></a>`).join("")}</div>` : ""}
    <div class="cta-box">
      <h2 style="color:#fff;border:none;margin-top:0;">${ar ? "جرّب اختبار DISC التنفيذي مجاناً الآن" : "Try the Executive 24-Question DISC Test Free"}</h2>
      <a class="cta-btn" href="/">${ar ? "ابدأ اختبارك الآن (2 تقرير مجاني)" : "Start Your Free Assessment"}</a>
      <a class="cta-btn" style="background:#334155;" href="/?tab=match">${ar ? "توافق مدير وموظف / فريق عمل" : "Team & Manager Match"}</a>
    </div>`;
  return renderShell({
    title: `${article.title} | HotGraphic DISC`,
    description: article.meta_description || article.title,
    canonical: `${baseUrl}/articles/${encodeURIComponent(article.slug)}`,
    lang: ar ? "ar" : "en",
    schemaJson: { "@context": "https://schema.org", "@type": "Article", headline: article.title, description: article.meta_description || article.title },
    faqItems,
    bodyHtml
  });
}

export function renderLlmsTxt(articles = [], baseUrl = "https://disc.hotgraphicksa.com") {
  return `# HotGraphic DISC — Qualified 24-Question Behavioral Assessment & Team Match

> Bilingual (Arabic & English) Executive DISC Behavioral Profiling (Adapted + Natural dual graphs, 12 behavioral tendencies, 8-zone pattern wheel, 4-arena adaptability playbook, 2-Person Team/Manager Match, and Live AI Work Coach). Built for both humans (2 Free DISC Reports + 1 Free Team Match on Google Sign-In) and AI agents via Solana x402 USDC.

## Core App & Style Guides
- [24-Question DISC Assessment](${baseUrl}/)
- [2-Person Team & Manager DISC Match](${baseUrl}/?tab=match)
- [Style D — Dominance Guide](${baseUrl}/style/d)
- [Style I — Influence Guide](${baseUrl}/style/i)
- [Style S — Steadiness Guide](${baseUrl}/style/s)
- [Style C — Conscientiousness Guide](${baseUrl}/style/c)

## AI Agent & x402 Discovery
- [OpenAPI 3.1 Spec](${baseUrl}/openapi.json)
- [x402 Manifest](${baseUrl}/.well-known/x402)
- [A2A Agent Card](${baseUrl}/.well-known/agent.json)
- \`POST ${baseUrl}/paid/disc-profile\` ($0.50 USDC): Generate full Dual-Graph DISC profile + 12 tendencies + SVG charts.
- \`POST ${baseUrl}/paid/disc-match\` ($0.50 USDC): Two-person Manager/Team/Partner DISC compatibility & Pace/Priority playbook.
- \`POST ${baseUrl}/paid/disc-chat\` ($0.10 USDC): Ask the live AI Career & Leadership Coach grounded in a DISC profile.
- \`POST ${baseUrl}/paid/disc-match-chat\` ($0.10 USDC): Ask the live AI Team Dynamics Coach grounded in a DISC Match report.

${articles.length ? `## Published Articles\n${articles.slice(0, 30).map((a) => `- [${a.title}](${baseUrl}/articles/${encodeURIComponent(a.slug)})`).join("\n")}\n` : ""}## Contact
- Brand: HotGraphic (Saudi Arabia) — https://www.hotgraphicksa.com
- Support: HotGraphic.KSA@gmail.com
`;
}

export function renderSitemapXml(articles = [], baseUrl = "https://disc.hotgraphicksa.com") {
  const urls = [
    { loc: `${baseUrl}/`, priority: "1.0" },
    { loc: `${baseUrl}/articles`, priority: "0.9" },
    ...["d", "i", "s", "c"].flatMap((k) => [
      { loc: `${baseUrl}/style/${k}`, priority: "0.85" },
      { loc: `${baseUrl}/style/${k}?lang=en`, priority: "0.75" }
    ]),
    ...articles.map((a) => ({ loc: `${baseUrl}/articles/${encodeURIComponent(a.slug)}`, priority: "0.8" }))
  ];
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${esc(u.loc)}</loc><priority>${u.priority}</priority></url>`).join("\n")}\n</urlset>`;
}

export async function generateDiscSeoArticleWithGemini({ topic, language = "ar", keywords = "", preserveSlug = "", existingArticles = [] }) {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) throw new Error("GEMINI_API_KEY is required.");
  const ar = language !== "en";
  const attempts = [
    { model: "gemini-3.5-flash", disableThinking: true },
    { model: "gemini-3.5-flash-lite", disableThinking: false },
    { model: "gemini-3.1-flash-lite", disableThinking: false }
  ];

  const linksBlock = (existingArticles || []).slice(0, 10).map((a) => `- /articles/${a.slug} (${a.title})`).join("\n");
  const prompt = ar
    ? `أنت خبير SEO وكاتب محتوى مهني في علم النفس السلوكي والقيادة وتحليل DISC لموقع HotGraphic DISC (disc.hotgraphicksa.com).
اكتب مقالاً احترافياً كاملاً 100% ومليئاً بالأمثلة العملية والروابط الداخلية والأسئلة التفاعلية حول:
الموضوع: ${topic}
الكلمات المفتاحية: ${keywords || topic}

الروابط الداخلية المتاحة (أدرج 4 إلى 6 روابط طبيعية):
- اختبار DISC من 24 سؤالاً: <a class="inline-link" href="/">اختبار DISC المجاني لتحليل الشخصية المهنية</a>
- توافق فرق العمل والمدراء: <a class="inline-link" href="/?tab=match">أداة توافق فرق العمل والقيادة (DISC)</a>
- أدلة الأنماط الأربعة: /style/d (الحازم), /style/i (المؤثر), /style/s (الثابت), /style/c (الدقيق)
${linksBlock ? `مقالات منشورة:\n${linksBlock}` : ""}

التزم بالتنسيق التالي:
TITLE: عنوان جذاب لجوجل (50-65 حرفاً)
SLUG: ${preserveSlug || "short-english-disc-slug"}
META: وصف ميتا جذاب (130-155 حرفاً)
KEYWORDS: كلمة1, كلمة2, كلمة3
HTML:
(750-1200 كلمة نظيفة بدون <h1> أو <script>، تبدأ بـ <div class="highlight-box"> وتحتوي على <div class="tip-grid"><div class="tip-card">...</div></div> وتُختم بـ <h2>الأسئلة الشائعة (اضغط لعرض الإجابة)</h2> مع 4 أسئلة داخل <div class="faq-list"><details class="faq-item"><summary>...</summary><div class="faq-ans">...</div></details></div>. إذا تضمن الموضوع قائمة أو الأنماط الأربعة D,I,S,C فأكملها 100% دون أي نقص!)`
    : `You are an expert HR & Behavioral Psychology SEO writer for HotGraphic DISC (disc.hotgraphicksa.com).
Write a complete, 100% original, practical executive SEO article on:
Topic: ${topic}
Keywords: ${keywords || topic}
Include 4-6 natural internal links (<a class="inline-link" href="/">24-Question DISC Test</a>, <a class="inline-link" href="/?tab=match">Team DISC Match</a>, /style/d?lang=en .. /style/c?lang=en).
Format:
TITLE: ...
SLUG: ${preserveSlug || "short-english-disc-slug"}
META: ...
KEYWORDS: ...
HTML:
(750-1200 clean HTML words with highlight-box, tip-grid cards, and 4 interactive <details class="faq-item"> FAQs. Always finish every item in any list 100%.)`;

  let lastErr = "Gemini unavailable";
  for (const att of attempts) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 50000);
    try {
      const generationConfig = { temperature: 0.7, maxOutputTokens: 8192 };
      if (att.disableThinking) generationConfig.thinkingConfig = { thinkingBudget: 0 };
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(att.model)}:generateContent?key=${encodeURIComponent(apiKey)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({ contents: [{ role: "user", parts: [{ text: prompt }] }], generationConfig })
      });
      const data = await res.json();
      if (!res.ok) { lastErr = data.error?.message || `HTTP ${res.status}`; continue; }
      const parts = data.candidates?.[0]?.content?.parts || [];
      const raw = (parts.find((p) => !p.thought && typeof p.text === "string")?.text || parts[0]?.text || "").replace(/^```[a-z]*\s*/i, "").replace(/```\s*$/, "").trim();
      const pick = (l) => (raw.match(new RegExp(`^${l}:\\s*(.+)$`, "im"))?.[1] || "").trim();
      const idx = raw.search(/^HTML:\s*/im);
      const bodyHtml = (idx >= 0 ? raw.slice(idx).replace(/^HTML:\s*/i, "") : raw).replace(/^```html\s*/i, "").replace(/```\s*$/, "").replace(/<script[\s\S]*?<\/script>/gi, "").trim();
      if (bodyHtml.length < 200) { lastErr = "Short body"; continue; }
      return {
        title: pick("TITLE") || topic,
        slug: preserveSlug ? slugify(preserveSlug) : slugify(pick("SLUG") || topic),
        meta_description: pick("META") || pick("TITLE") || topic,
        keywords: pick("KEYWORDS") || keywords || topic,
        language: ar ? "ar" : "en",
        body_html: bodyHtml
      };
    } catch (err) {
      lastErr = err.message;
    } finally {
      clearTimeout(timer);
    }
  }
  throw new Error(lastErr);
}
