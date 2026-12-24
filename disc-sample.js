/**
 * HotGraphic DISC — FULL UNABRIDGED Real Sample Report for Prospective Buyers
 * Uses Nasser Al-Jubaili's REAL verified DISC scores:
 *   Adapted (Graph I): D:58, I:12, S:19, C:93
 *   Natural (Graph II): D:50, I:10, S:66, C:89  -> Combined Pattern: C/Sc
 * Renders the COMPLETE 4-Part Executive Report (Parts I, II, III, IV + Conclusion & QR Codes — zero truncation!)
 * using the exact same renderer as the 20+ page Executive PDF, cached in memory & Supabase at $0 per-view AI cost.
 */

import { generateDiscReport } from "./disc-engine.js";
import { buildDiscPdfHtml, generateExecutivePdfBuffer } from "./disc-pdf.js";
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
  const revSum = reviewsBundle?.summary || {};

  // Reuse the EXACT full 4-Part HTML from the 20+ page Executive PDF so visitors see 100% unabridged length!
  const fullPdfHtml = buildDiscPdfHtml(report);
  const styleMatch = fullPdfHtml.match(/<style>([\s\S]*?)<\/style>/i);
  const bodyMatch = fullPdfHtml.match(/<body>([\s\S]*?)<\/body>/i);
  const pdfCss = styleMatch ? styleMatch[1] : "";
  const fullBodyInner = bodyMatch ? bodyMatch[1] : "";

  const title = ar
    ? `مثال حقيقي كامل بدون اختصار لتقرير DISC التنفيذي — ${report.person?.full_name} (${sc.combinedCode}) | HotGraphic DISC`
    : `Full Unabridged Real Sample Executive DISC Report — ${report.person?.full_name} (${sc.combinedCode}) | HotGraphic DISC`;

  return `<!DOCTYPE html>
<html lang="${ar ? "ar" : "en"}" dir="${ar ? "rtl" : "ltr"}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(ar ? "استعرض النسخة الكاملة غير المختصرة (جميع الأجزاء الأربعة — 20+ صفحة) من تقرير HotGraphic DISC التنفيذي الحقيقي لناصر الجبيلي (نمط C/Sc) قبل الشراء." : "Explore the complete, unabridged 4-part (20+ page) real HotGraphic Executive DISC Self Profile sample for Nasser Al-Jubaili (C/Sc) before buying.")}" />
  <link rel="icon" href="/favicon.ico" />
  <link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@500;600;700;800;900&family=Tajawal:wght@400;500;700;800;900&display=swap" rel="stylesheet" />
  <style>
    ${pdfCss}
    /* Responsive Web Wrapper Overrides for Full-Length Sample Reading */
    body { background: #e9eef5 !important; font-size: 14.5px !important; line-height: 1.72 !important; }
    .sample-topbar {
      position: sticky; top: 0; z-index: 40;
      background: linear-gradient(135deg, #0f172a, #1e293b); color: #fff;
      border-bottom: 4px solid #F24F26; padding: 12px 20px;
      display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px;
      box-shadow: 0 4px 18px rgba(15,23,42,0.18);
    }
    .sample-topbar a { color: #fff; text-decoration: none; font-weight: 800; }
    .s-btn {
      display: inline-flex; align-items: center; gap: 6px; border: none; border-radius: 10px;
      padding: 9px 15px; font-family: inherit; font-weight: 800; font-size: 0.86rem; cursor: pointer; text-decoration: none;
    }
    .s-btn-orange { background: #F24F26; color: #fff; }
    .s-btn-navy { background: #0f172a; color: #fff; }
    .s-btn-ghost { background: rgba(255,255,255,0.12); color: #fff; border: 1px solid rgba(255,255,255,0.25); }
    .sample-shell { max-width: 980px; margin: 20px auto 60px; padding: 0 14px; }
    .sample-ribbon {
      background: linear-gradient(135deg, #fff7ed, #ffedd5); border: 2px solid #F24F26; border-radius: 16px;
      padding: 18px 22px; margin-bottom: 18px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 14px;
    }
    .sample-paper {
      background: #ffffff; border: 1px solid #cbd5e1; border-radius: 18px;
      padding: 26px 30px; box-shadow: 0 10px 34px rgba(15,23,42,0.09); overflow-x: auto;
    }
    /* Make A4 cover page fit cleanly inside the web reading container */
    .sample-paper .cover-page {
      width: 100% !important; height: auto !important; min-height: 480px;
      border-radius: 14px; margin-bottom: 24px; padding: 28px 28px !important;
      border: 1px solid #cbd5e1;
    }
    .sample-paper .cover-bottom { margin-bottom: 10px !important; margin-top: 28px !important; }
    .sample-paper .cover-title { font-size: clamp(2rem, 4vw, 2.8rem) !important; }
    .sample-paper .cover-recipient { font-size: clamp(1.5rem, 3vw, 2.1rem) !important; }
    .sample-paper table.disc-tbl { font-size: 0.86rem !important; }
    .sample-paper .toc-pg { display: none; }
    .sample-paper .visual-dash-bottom { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
    .sample-cta-foot {
      margin-top: 24px; background: linear-gradient(135deg, #0f172a, #1e293b); color: #fff;
      border-radius: 18px; padding: 28px 24px; text-align: center; border: 2px solid #F24F26;
    }
    @media (max-width: 720px) {
      .sample-paper { padding: 16px 14px; }
      .sample-paper .visual-dash-bottom, .sample-paper .grid-2, .sample-paper .grid-3, .sample-paper .qr-grid { grid-template-columns: 1fr !important; }
      .sample-paper .cover-meta-row { grid-template-columns: 1fr !important; }
    }
  </style>
</head>
<body>
  <header class="sample-topbar">
    <a href="/">HotGraphic DISC · ${ar ? "مثال التقرير الكامل" : "Full Sample Report"}</a>
    <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
      <a class="s-btn s-btn-ghost" href="/sample?lang=${ar ? "en" : "ar"}">${ar ? "English Sample" : "النسخة العربية"}</a>
      <a class="s-btn s-btn-ghost" href="/api/disc/sample-pdf?lang=${ar ? "ar" : "en"}" target="_blank">📥 ${ar ? "تحميل PDF (20+ صفحة)" : "Download PDF (20+ Pages)"}</a>
      <a class="s-btn s-btn-orange" href="/${ar ? "" : "?lang=en"}">🚀 ${ar ? "احصل على تقريرك الآن (150 ر.س)" : "Get Your Report ($40)"}</a>
    </div>
  </header>

  <main class="sample-shell">
    <div class="sample-ribbon">
      <div style="flex:1;min-width:240px;">
        <div style="display:inline-block;background:#F24F26;color:#fff;font-size:0.78rem;font-weight:900;padding:3px 11px;border-radius:999px;margin-bottom:6px;">
          ${ar ? "👁️ النسخة الكاملة غير المختصرة (جميع الأجزاء الأربعة · 20+ صفحة)" : "👁️ FULL UNABRIDGED 4-PART REAL SAMPLE (20+ PAGES)"}
        </div>
        <h1 style="margin:0 0 4px;font-size:1.3rem;color:#0f172a;">
          ${ar ? "مثال حقيقي 100%: التقرير التنفيذي الكامل لناصر الجبيلي (نمط C/Sc)" : "100% Real Full Example: Nasser Al-Jubaili's Executive DISC Report (Style C/Sc)"}
        </h1>
        <p style="margin:0;font-size:0.9rem;color:#7c2d12;">
          ${ar
            ? "تصفّح التقرير الكامل من الغلاف حتى الخاتمة ودفتر التمارين — هذا بالضبط نفس الطول والعمق الذي ستحصل عليه في تقريرك الشخصي!"
            : "Scroll through every single part from Cover to Workbook & Conclusion — this is the exact full length & depth you receive in your own report!"}
        </p>
        ${revSum.count ? `<div style="margin-top:6px;font-size:0.84rem;font-weight:800;color:#0f172a;">⭐ ${ar ? `تقييم القرّاء الموثّقين: ${revSum.avgRating}/5 (نسبة الدقة ${revSum.accuracyPct}% من ${revSum.count} تقييم حقيقي)` : `Verified Reader Rating: ${revSum.avgRating}/5 (${revSum.accuracyPct}% accuracy across ${revSum.count} verified reviews)`}</div>` : ""}
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <a class="s-btn s-btn-navy" href="/api/disc/sample-pdf?lang=${ar ? "ar" : "en"}" target="_blank">📥 ${ar ? "تحميل PDF الكامل" : "Download Full Sample PDF"}</a>
        <a class="s-btn s-btn-orange" href="/${ar ? "" : "?lang=en"}">🚀 ${ar ? "استخرج تقريرك الآن (150 ر.س)" : "Get Yours Now ($40)"}</a>
      </div>
    </div>

    <article class="sample-paper">
      ${fullBodyInner}
    </article>

    <div class="sample-cta-foot">
      <h2 style="margin:0 0 8px;color:#fff;font-size:1.45rem;">${ar ? "رأيت الطول والعمق الحقيقي بعينك — جاهز لتقريرك التنفيذي الخاص؟" : "You've Seen the Real Full Depth — Ready for Your Own Executive Report?"}</h2>
      <p style="margin:0 auto 18px;max-width:650px;color:#cbd5e1;font-size:0.95rem;">
        ${ar ? "24 سؤالاً (5 دقائق) · تقرير PDF كامل (+20 صفحة) يُرسل تلقائياً إلى بريدك الإلكتروني + ملف AI (.md) + مستشار ذكاء اصطناعي + توافق شخصين مجاني 100%." : "24 questions (5 mins) · Complete 20+ page PDF emailed automatically + AI Agent (.md) file + Live AI Coach + 100% FREE 2-Person Match."}
      </p>
      <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
        <a class="s-btn s-btn-orange" style="padding:13px 26px;font-size:1rem;" href="/${ar ? "" : "?lang=en"}">🚀 ${ar ? "ابدأ اختبار الـ24 سؤالاً الآن (150 ر.س)" : "Start Your 24-Question Test ($40 / 150 SAR)"}</a>
        <a class="s-btn s-btn-ghost" style="padding:13px 20px;" href="/api/disc/sample-pdf?lang=${ar ? "ar" : "en"}" target="_blank">📥 ${ar ? "تحميل PDF المثال الكامل" : "Download Full Sample PDF"}</a>
        <a class="s-btn s-btn-ghost" style="padding:13px 20px;border-color:#86efac;color:#bbf7d0;" href="/?tab=match${ar ? "" : "&lang=en"}">🤝 ${ar ? "توافق شخصين (مجاني)" : "2-Person Match (FREE)"}</a>
      </div>
    </div>
  </main>
</body>
</html>`;
}
