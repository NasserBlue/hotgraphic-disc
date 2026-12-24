/**
 * HotGraphic DISC — Real Full Sample Report for Prospective Buyers
 * Uses Nasser Al-Jubaili's REAL verified DISC scores:
 *   Adapted (Graph I): D:58, I:12, S:19, C:93
 *   Natural (Graph II): D:50, I:10, S:66, C:89  -> Combined Pattern: C/Sc
 * Cached in memory & Supabase state so visitors preview instantly at $0 per-view AI cost!
 */

import { generateDiscReport } from "./disc-engine.js";
import { generateExecutivePdfBuffer } from "./disc-pdf.js";
import { getCachedSampleReport, saveCachedSampleReport } from "./db.js";

const SAMPLE_MEM_CACHE = new Map();
const SAMPLE_PDF_CACHE = new Map();

function esc(s) {
  return String(s || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export async function getNasserSampleReport(lang = "ar") {
  const cleanLang = lang === "en" ? "en" : "ar";
  if (SAMPLE_MEM_CACHE.has(cleanLang)) return SAMPLE_MEM_CACHE.get(cleanLang);

  const cached = await getCachedSampleReport(cleanLang);
  if (cached && cached.scoring?.combinedCode) {
    SAMPLE_MEM_CACHE.set(cleanLang, cached);
    return cached;
  }

  const report = await generateDiscReport({
    full_name: cleanLang === "ar" ? "ناصر الجبيلي" : "Nasser Al-Jubaili",
    gender: "male",
    focus: "work",
    language: cleanLang,
    directScores: {
      adapted: { D: 58, I: 12, S: 19, C: 93 },
      natural: { D: 50, I: 10, S: 66, C: 89 }
    }
  });
  report.isRealSample = true;

  SAMPLE_MEM_CACHE.set(cleanLang, report);
  if (report.aiLive) {
    await saveCachedSampleReport(cleanLang, report).catch(() => {});
  }
  return report;
}

export async function getNasserSamplePdfBuffer(lang = "ar") {
  const cleanLang = lang === "en" ? "en" : "ar";
  if (SAMPLE_PDF_CACHE.has(cleanLang)) return SAMPLE_PDF_CACHE.get(cleanLang);
  const report = await getNasserSampleReport(cleanLang);
  const res = await generateExecutivePdfBuffer(report);
  SAMPLE_PDF_CACHE.set(cleanLang, res);
  return res;
}

export function renderNasserSamplePageHtml(report, lang = "ar", reviewsBundle = null) {
  const ar = lang !== "en";
  const sc = report.scoring || {};
  const n = report.narrative || {};
  const p1 = report.part1 || {};
  const p3 = report.part3 || {};
  const arch = ar ? sc.archetype?.ar : sc.archetype?.en;
  const revSum = reviewsBundle?.summary || {};
  const title = ar
    ? `مثال حقيقي كامل لتقرير DISC التنفيذي — ${report.person?.full_name} (${sc.combinedCode}) | HotGraphic DISC`
    : `Real Full Sample Executive DISC Report — ${report.person?.full_name} (${sc.combinedCode}) | HotGraphic DISC`;

  const tendenciesHtml = (sc.tendencies || [])
    .map(
      (t) => `
      <div class="tend-card">
        <div>
          <strong style="color:#0f172a;">${esc(ar ? t.arName : t.enName)}</strong>
          <div style="font-size:0.84rem;color:#475569;margin-top:3px;">
            ${ar ? "الفطري:" : "Natural:"} <strong style="color:#0f172a;">${esc(ar ? t.natural?.labelAr : t.natural?.labelEn)}</strong>
            &nbsp;·&nbsp;
            ${ar ? "المتكيّف:" : "Adapted:"} <strong style="color:#F24F26;">${esc(ar ? t.adapted?.labelAr : t.adapted?.labelEn)}</strong>
          </div>
          <div style="font-size:0.83rem;color:#64748b;margin-top:4px;">${esc(ar ? t.narrativeAr : t.narrativeEn)}</div>
        </div>
        <div style="min-width:220px;">${t.barSvg || ""}</div>
      </div>`
    )
    .join("");

  const planHtml = (n.actionableProductivityPlan || [])
    .map(
      (step, idx) => `
      <div class="action-card">
        <strong style="color:#c2410c;">${idx + 1}. ${esc(step.title)}</strong>
        <p style="margin:4px 0 0;font-size:0.9rem;color:#334155;">${esc(step.steps)}</p>
      </div>`
    )
    .join("");

  const arenas = p3.adaptabilityArenas || [];
  const arenasHtml = arenas
    .map(
      (a) => `
      <div class="box">
        <strong style="color:#0f172a;">${esc(ar ? a.arTitle : a.enTitle)}</strong>
        <ul style="margin:6px 0 0;padding-inline-start:18px;font-size:0.88rem;color:#334155;">
          ${((ar ? a.arPoints : a.enPoints) || []).slice(0, 4).map((x) => `<li>${esc(x)}</li>`).join("")}
        </ul>
      </div>`
    )
    .join("");

  return `<!DOCTYPE html>
<html lang="${ar ? "ar" : "en"}" dir="${ar ? "rtl" : "ltr"}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(ar ? "استعرض مثالاً حقيقياً كاملاً لتقرير HotGraphic DISC التنفيذي (تقرير ناصر الجبيلي — نمط C/Sc) مع الرسوم البيانية والميول الـ12 وخطة الإنتاجية وملف PDF جاهز قبل الشراء." : "Explore a real, complete HotGraphic Executive DISC Self Profile sample (Nasser Al-Jubaili — C/Sc) with Dual Graphs, 12 Behavioral Tendencies, Productivity Plan, and downloadable PDF before buying.")}" />
  <link rel="icon" href="/favicon.ico" />
  <link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@600;700;800;900&family=Tajawal:wght@400;500;700;800;900&display=swap" rel="stylesheet" />
  <style>
    :root { --navy:#1e293b; --navy-dark:#0f172a; --orange:#F24F26; --bg:#f4f6fa; --border:#e2e8f0; --muted:#64748b; }
    * { box-sizing:border-box; }
    body { margin:0; background:var(--bg); color:var(--navy); font-family:${ar ? '"Tajawal",sans-serif' : '"Montserrat",sans-serif'}; line-height:1.75; }
    .topbar { background:linear-gradient(135deg,var(--navy),var(--navy-dark)); color:#fff; border-bottom:4px solid var(--orange); padding:13px 20px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; }
    .topbar a { color:#fff; text-decoration:none; font-weight:800; }
    .btn { display:inline-flex; align-items:center; gap:6px; border:none; border-radius:10px; padding:9px 16px; font-family:inherit; font-weight:800; font-size:0.88rem; cursor:pointer; text-decoration:none; }
    .btn-orange { background:var(--orange); color:#fff; }
    .btn-navy { background:var(--navy); color:#fff; }
    .btn-ghost { background:rgba(255,255,255,0.12); color:#fff; border:1px solid rgba(255,255,255,0.25); }
    .wrap { max-width:1020px; margin:20px auto; padding:0 14px 60px; }
    .sample-ribbon {
      background:linear-gradient(135deg,#fff7ed,#ffedd5); border:2px solid var(--orange); border-radius:16px;
      padding:18px 22px; margin-bottom:18px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:14px;
    }
    .card { background:#fff; border:1px solid var(--border); border-radius:16px; padding:24px 26px; box-shadow:0 6px 24px rgba(15,23,42,0.06); margin-bottom:18px; }
    .cover { background:linear-gradient(135deg,#0f172a,#1e293b); color:#fff; border-radius:16px; padding:26px 26px; border-bottom:5px solid var(--orange); margin-bottom:18px; }
    .grid-2 { display:grid; grid-template-columns:repeat(auto-fit,minmax(290px,1fr)); gap:14px; }
    .box { background:#f8fafc; border:1px solid var(--border); border-radius:12px; padding:14px 16px; }
    .box-do { background:#f0fdf4; border-color:#bbf7d0; }
    .box-dont { background:#fef2f2; border-color:#fecaca; }
    .sec-h { font-size:1.18rem; font-weight:900; color:var(--navy-dark); border-bottom:2px solid #f1f5f9; padding-bottom:6px; margin:24px 0 12px; }
    .tend-card { display:grid; grid-template-columns:1.3fr 240px; gap:14px; align-items:center; padding:12px 14px; border:1px solid var(--border); border-radius:12px; margin-bottom:10px; background:#fff; }
    @media (max-width:720px) { .tend-card { grid-template-columns:1fr; } }
    .action-card { background:#fff; border:1.5px solid #fed7aa; border-inline-start:5px solid var(--orange); border-radius:12px; padding:12px 16px; margin-bottom:10px; }
    .pill { display:inline-block; padding:3px 10px; border-radius:999px; font-weight:800; font-size:0.78rem; }
    .cta-foot { background:linear-gradient(135deg,#0f172a,#1e293b); color:#fff; border-radius:18px; padding:28px 24px; text-align:center; border:2px solid var(--orange); }
  </style>
</head>
<body>
  <header class="topbar">
    <a href="/">HotGraphic DISC</a>
    <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
      <a class="btn btn-ghost" href="/sample?lang=${ar ? "en" : "ar"}">${ar ? "English Sample" : "النسخة العربية"}</a>
      <a class="btn btn-ghost" href="/start${ar ? "" : "?lang=en"}">${ar ? "عن التقرير" : "Overview"}</a>
      <a class="btn btn-orange" href="/${ar ? "" : "?lang=en"}">${ar ? "ابدأ تقريرك الآن (150 ر.س)" : "Get Your Own Report ($40)"}</a>
    </div>
  </header>

  <main class="wrap">
    <!-- Transparent Real Sample Notice Banner -->
    <div class="sample-ribbon">
      <div style="flex:1;min-width:240px;">
        <div style="display:inline-block;background:#F24F26;color:#fff;font-size:0.76rem;font-weight:900;padding:3px 10px;border-radius:999px;margin-bottom:6px;">
          ${ar ? "👁️ مثال حقيقي 100% قبل الشراء" : "👁️ 100% REAL SAMPLE REPORT PREVIEW"}
        </div>
        <h1 style="margin:0 0 4px;font-size:1.34rem;color:#0f172a;">
          ${ar ? "هذا مثال حقيقي كامل لتقرير ناصر الجبيلي (نمط C/Sc) — شاهد الجودة قبل أن تدفع ريالاً واحداً!" : "Real Executive Report Example — Nasser Al-Jubaili (Style C/Sc) — See Exactly What You Get Before Buying!"}
        </h1>
        <p style="margin:0;font-size:0.9rem;color:#7c2d12;">
          ${ar ? "النتائج والرسوم البيانية والميول الـ12 وخطة الإنتاجية أدناه مستخرجة من درجات حقيقية مطابقة تماماً لما ستحصل عليه في تقريرك الشخصي." : "Every graph, score, behavioral tendency, and productivity plan below was generated from real scores — identical to the executive PDF you receive."}
        </p>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <a class="btn btn-navy" href="/api/disc/sample-pdf?lang=${ar ? "ar" : "en"}" target="_blank">📥 ${ar ? "تحميل ملف PDF الحقيقي (20+ صفحة)" : "Download Full Sample PDF (20+ Pages)"}</a>
        <a class="btn btn-orange" href="/${ar ? "" : "?lang=en"}">🚀 ${ar ? "استخرج تقريرك (150 ر.س)" : "Get Yours Now ($40)"}</a>
      </div>
    </div>

    <!-- Real Cover Header -->
    <div class="cover">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px;">
        <span class="pill" style="background:rgba(242,79,38,0.22);color:#ffb8a3;border:1px solid #F24F26;">${ar ? "نسخة مثال حقيقي · التقرير التنفيذي المعتمد DISC Self" : "REAL SAMPLE · EXECUTIVE DISC SELF PROFILE"}</span>
        <span style="font-size:0.86rem;color:#cbd5e1;direction:ltr;">disc.hotgraphicksa.com</span>
      </div>
      <h2 style="margin:0 0 6px;font-size:1.85rem;color:#fff;">${esc(report.person?.full_name)} — <span style="color:#ffb8a3;">${esc(sc.combinedCode)} (${esc(arch)})</span></h2>
      <div style="display:flex;gap:12px;flex-wrap:wrap;font-size:0.9rem;color:#e2e8f0;margin-top:10px;direction:ltr;">
        <span><strong>Adapted (Work):</strong> D:${sc.adapted?.D} · I:${sc.adapted?.I} · S:${sc.adapted?.S} · C:${sc.adapted?.C}</span>
        <span>|</span>
        <span><strong>Natural (Core):</strong> D:${sc.natural?.D} · I:${sc.natural?.I} · S:${sc.natural?.S} · C:${sc.natural?.C}</span>
      </div>
      ${revSum.count ? `<div style="margin-top:12px;font-size:0.86rem;color:#fde68a;font-weight:700;">⭐ ${ar ? `تقييم القرّاء الموثّقين: ${revSum.avgRating}/5 (دقة ${revSum.accuracyPct}% من ${revSum.count} مراجعة حقيقية)` : `Verified Readers Rating: ${revSum.avgRating}/5 (${revSum.accuracyPct}% accuracy across ${revSum.count} verified reviews)`}</div>` : ""}
    </div>

    <div class="card">
      <div class="sec-h" style="margin-top:0;">1. ${ar ? "الملخص التنفيذي الشخصي (6 فقرات تحليلية)" : "Executive Behavioral Profile Summary"}</div>
      <p style="font-size:0.98rem;color:#1e293b;">${esc(n.executiveSummary || "")}</p>
      ${(n.generalCharacteristics || []).map((p) => `<p style="color:#334155;">${esc(p)}</p>`).join("")}

      <div class="sec-h">2. ${ar ? "المخططان البيانيان (المتكيّف في العمل مقابل الفطري تحت الضغط) + عجلة الأنماط الـ8" : "Dual Behavioral Graphs (Adapted vs. Natural) + 8-Zone DISC Wheel"}</div>
      <div class="grid-2" style="align-items:center;">
        <div class="box" style="text-align:center;">${report.visuals?.dualBarSvg || ""}</div>
        <div class="box" style="text-align:center;">${report.visuals?.wheelSvg || ""}</div>
      </div>

      <div class="sec-h">3. ${ar ? "دليل التواصل (افعل ولا تفعل) + المحفّزات ونقاط القوة" : "Communication DOs & DON'Ts + Core Motivations & Strengths"}</div>
      <div class="grid-2">
        <div class="box box-do">
          <strong style="color:#166534;">✔ ${ar ? "كيف تتواصل مع هذا النمط بنجاح (افعل):" : "Communication DOs:"}</strong>
          <ul>${(n.communicationDo || []).map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
        </div>
        <div class="box box-dont">
          <strong style="color:#991b1b;">✖ ${ar ? "تجنّب هذه الأخطاء عند التعامل معه (لا تفعل):" : "Communication DON'Ts:"}</strong>
          <ul>${(n.communicationDont || []).map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
        </div>
      </div>
      <div class="grid-2" style="margin-top:12px;">
        <div class="box">
          <strong>🌟 ${ar ? "أبرز نقاط القوة للمؤسسة والفريق:" : "Value to the Organization:"}</strong>
          <ul>${(n.organizationStrengths || []).map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
        </div>
        <div class="box" style="background:#fffbeb;border-color:#fde68a;">
          <strong>🔍 ${ar ? "نقاط الانتباه ومجالات التطوير:" : "Blind Spots & Growth Edges:"}</strong>
          <ul>${(n.growthAreas || []).map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
        </div>
      </div>

      <div class="sec-h">4. ${ar ? "الميول السلوكية الـ12 بمقياس مزدوج (12 Behavioral Tendencies)" : "All 12 Behavioral Tendencies (Natural vs. Adapted Dual Bars)"}</div>
      ${tendenciesHtml}

      <div class="sec-h">5. ${ar ? "خطة الإنتاجية والعمل العملية (خطوات واقعية قابلة للتطبيق غداً)" : "Custom Actionable Productivity & Workflow Plan"}</div>
      ${planHtml}

      ${arenasHtml ? `<div class="sec-h">6. ${ar ? "دليل التكيّف في 4 بيئات (العمل · المبيعات · المجتمع · التعلم)" : "4-Arena Adaptability Playbook (Work · Sales · Social · Learning)"}</div><div class="grid-2">${arenasHtml}</div>` : ""}

      <div class="box" style="margin-top:18px;background:#f0f9ff;border-color:#bae6fd;">
        <strong>📑 ${ar ? "وماذا يوجد أيضاً داخل ملف PDF الكامل؟" : "Plus What Else Is Inside the Full Downloadable PDF?"}</strong>
        <p style="margin:4px 0 0;font-size:0.9rem;color:#334155;">
          ${ar
            ? "يحتوي ملف PDF التنفيذي (20+ صفحة) أيضاً على: <strong>فهرس تفاعلي بأرقام صفحات دقيقة</strong>، <strong>شرح كامل للأنماط الأربعة D/I/S/C ومصفوفة ردود الفعل تحت الهجوم</strong>، <strong>جداول مصفوفة الكلمات السلوكية (المستويات 1–6)</strong>، <strong>دفتر تمارين عملي كامل قابل للطباعة (الجزء الرابع)</strong>، بالإضافة إلى <strong>ملف AI (.md)</strong> و<strong>10 أسئلة مع المستشار الذكي</strong>!"
            : "The full 20+ page Executive PDF also includes a <strong>Clickable Table of Contents with exact page numbers</strong>, <strong>Full Part I Guide to all 4 DISC styles & Conflict Matrix</strong>, <strong>6-Level Highlighted Word Sketch Tables</strong>, <strong>Part IV Printable Coaching Workbook</strong>, plus an <strong>AI Agent (.md) export</strong> and <strong>10 Live AI Coach Q&As</strong>!"}
        </p>
      </div>
    </div>

    <div class="cta-foot">
      <h2 style="margin:0 0 8px;color:#fff;">${ar ? "أعجبك مستوى العمق والوضوح؟ احصل على تقريرك الشخصي الآن!" : "Like This Level of Depth? Get Your Own Executive DISC Report Now!"}</h2>
      <p style="margin:0 auto 18px;max-width:650px;color:#cbd5e1;">
        ${ar ? "5 دقائق فقط (24 سؤالاً) · تقريرك التنفيذي الكامل PDF يُرسل تلقائياً إلى بريدك الإلكتروني + مستشار ذكاء اصطناعي + توافق شخصين مجاني 100%." : "Just 5 minutes (24 questions) · Your full Executive PDF emailed automatically + Live AI Coach + 100% FREE 2-Person Match."}
      </p>
      <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
        <a class="btn btn-orange" style="padding:13px 26px;font-size:1rem;" href="/${ar ? "" : "?lang=en"}">🚀 ${ar ? "ابدأ اختبار الـ24 سؤالاً الآن (150 ر.س)" : "Start Your 24-Question Test ($40 / 150 SAR)"}</a>
        <a class="btn btn-ghost" style="padding:13px 20px;" href="/api/disc/sample-pdf?lang=${ar ? "ar" : "en"}" target="_blank">📥 ${ar ? "تحميل PDF المثال الكامل" : "Download Full Sample PDF"}</a>
        <a class="btn btn-ghost" style="padding:13px 20px;border-color:#86efac;color:#bbf7d0;" href="/?tab=match${ar ? "" : "&lang=en"}">🤝 ${ar ? "توافق شخصين (مجاني)" : "2-Person Match (FREE)"}</a>
      </div>
    </div>
  </main>
</body>
</html>`;
}
