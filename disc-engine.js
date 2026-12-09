/**
 * HotGraphic DISC — Comprehensive 3-Part Executive Individual DISC Report Engine
 * Mirrors the depth and richness of a 30–40 page certified executive DISC report (100% original bilingual AR/EN):
 * - PART I: Understanding ALL 4 DISC Styles (Descriptors, 16-Row Deeper Look Matrix incl. Conflict, 4 Communication Guides)
 * - PART II: Understanding Yourself (6-Paragraph Profile, 8-Point Style Overview, Full 6-Level Highlighted Word Sketch Tables
 *            for Adapted & Natural, Dual eGraphs, 8-Zone Wheel, Communication DO/DON'T, Motivations/Needs, Org Value,
 *            Stress & Conflict, Growth Areas, Concrete Actionable Productivity & Home/Work System Plan,
 *            Full 12 Behavioral Tendencies Summary + Detailed Dual-Bar Cards, Summary Worksheet)
 * - PART III: Understanding Others & Adaptability (2 Power Questions, Pace & Priority Tension Map, Direct/Open & Pace/Priority
 *            Modification Tables, Full 4-Arena Adaptability Playbook, DISC Power Team Builder)
 */

import { scoreDiscAssessment } from "./disc-scoring.js";
import { CORE_STYLES, WORD_SKETCH } from "./disc-data.js";
import { buildDualBarChartSvg, buildTendencyBarSvg, buildWheelSvg } from "./disc-svg.js";
import {
  ADAPT_MODIFY_GUIDES,
  COMMUNICATING_WITH_STYLES,
  DEEPER_LOOK_MATRIX,
  POWER_TEAM_TABLE,
  buildTendencyNarrative
} from "./disc-reference-data.js";

const GEMINI_POOLS = [
  { model: "gemini-3.5-flash", disableThinking: true },
  { model: "gemini-3.5-flash-lite", disableThinking: false },
  { model: "gemini-3.1-flash-lite", disableThinking: false }
];

async function callGeminiJson(prompt, timeoutMs = 55000) {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return { ok: false, error: "GEMINI_API_KEY missing" };

  let lastErr = "Gemini unavailable";
  for (const pool of GEMINI_POOLS) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const generationConfig = {
        temperature: 0.55,
        responseMimeType: "application/json",
        maxOutputTokens: 6500
      };
      if (pool.disableThinking) generationConfig.thinkingConfig = { thinkingBudget: 0 };

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(pool.model)}:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body: JSON.stringify({
            contents: [{ role: "user", parts: [{ text: prompt }] }],
            generationConfig
          })
        }
      );
      const data = await res.json();
      if (!res.ok) {
        lastErr = data.error?.message || `HTTP ${res.status}`;
        continue;
      }
      const parts = data.candidates?.[0]?.content?.parts || [];
      const text = parts.find((p) => !p.thought && typeof p.text === "string")?.text || parts[0]?.text || "";
      const parsed = JSON.parse(text.replace(/^```json\s*/i, "").replace(/```\s*$/, "").trim());
      return { ok: true, model: pool.model, data: parsed };
    } catch (err) {
      lastErr = err.name === "AbortError" ? `Timeout (${pool.model})` : err.message;
    } finally {
      clearTimeout(timer);
    }
  }
  return { ok: false, error: lastErr };
}

function buildFullWordSketchMatrix(lang = "ar") {
  const ar = lang !== "en";
  const headerRows = {
    focus: {
      label: ar ? "التركيز (DISC Focus)" : "DISC Focus",
      D: CORE_STYLES.D[ar ? "ar" : "en"].focus,
      I: CORE_STYLES.I[ar ? "ar" : "en"].focus,
      S: CORE_STYLES.S[ar ? "ar" : "en"].focus,
      C: CORE_STYLES.C[ar ? "ar" : "en"].focus
    },
    needs: {
      label: ar ? "الاحتياجات (Needs)" : "Needs",
      D: CORE_STYLES.D[ar ? "ar" : "en"].needs,
      I: CORE_STYLES.I[ar ? "ar" : "en"].needs,
      S: CORE_STYLES.S[ar ? "ar" : "en"].needs,
      C: CORE_STYLES.C[ar ? "ar" : "en"].needs
    },
    emotions: {
      label: ar ? "المشاعر (Emotions)" : "Emotions",
      D: CORE_STYLES.D[ar ? "ar" : "en"].emotions,
      I: CORE_STYLES.I[ar ? "ar" : "en"].emotions,
      S: CORE_STYLES.S[ar ? "ar" : "en"].emotions,
      C: CORE_STYLES.C[ar ? "ar" : "en"].emotions
    },
    fears: {
      label: ar ? "المخاوف (Fears)" : "Fears",
      D: CORE_STYLES.D[ar ? "ar" : "en"].fears,
      I: CORE_STYLES.I[ar ? "ar" : "en"].fears,
      S: CORE_STYLES.S[ar ? "ar" : "en"].fears,
      C: CORE_STYLES.C[ar ? "ar" : "en"].fears
    }
  };

  const levels = [6, 5, 4, 3, 2, 1].map((lvl) => ({
    level: lvl,
    D: WORD_SKETCH.D[lvl][ar ? "ar" : "en"],
    I: WORD_SKETCH.I[lvl][ar ? "ar" : "en"],
    S: WORD_SKETCH.S[lvl][ar ? "ar" : "en"],
    C: WORD_SKETCH.C[lvl][ar ? "ar" : "en"]
  }));

  return { headerRows, levels };
}

function buildFallbackNarrative({ name, lang, scoring }) {
  const ar = lang !== "en";
  const nat = scoring.primaryNatural[ar ? "ar" : "en"];
  const adp = scoring.primaryAdapted[ar ? "ar" : "en"];
  const arch = ar ? scoring.archetype.ar : scoring.archetype.en;

  if (!ar) {
    return {
      executiveSummary: `${name}'s DISC profile blends Adapted ${scoring.adaptedPattern} (${scoring.adaptedCode4}) with Natural ${scoring.naturalPattern} (${scoring.naturalCode4}) — the ${arch} archetype.`,
      generalCharacteristics: [
        `${name} naturally relies on ${nat.strength.toLowerCase()}, approaching responsibilities with ${nat.pace.toLowerCase()} ${nat.priority.toLowerCase()} clarity.`,
        `In ${scoring.focus} environments, ${name} emphasizes ${adp.focus.toLowerCase()} to maintain dependable standards.`
      ],
      styleOverview: {
        emotionalCharacteristic: nat.emotions,
        goals: adp.needs,
        howOthersValued: nat.strength,
        influencesGroup: adp.strength,
        valueToOrganization: nat.strength,
        cautions: nat.overextended,
        underPressure: adp.overextended,
        fears: nat.fears
      },
      energyStretchNote: scoring.significantShifts.length
        ? `Adaptation stretch detected (${scoring.significantShifts.map((s) => `${s.trait}: ${s.natural}→${s.adapted}`).join(", ")}).`
        : `Natural and Adapted styles align comfortably.`,
      communicationDo: [`Respect ${name}'s ${nat.pace.toLowerCase()} pace`, `Focus on ${adp.focus.toLowerCase()}`],
      communicationDont: [`Do not trigger stress around ${nat.fears.toLowerCase()}`],
      motivationsWants: [adp.needs, nat.needs],
      coreNeeds: [nat.needs, `Clear expectations`],
      organizationStrengths: [nat.strength, adp.strength],
      workStyleTendencies: [nat.pace, nat.priority],
      idealEnvironment: [`Clear standards`, `Mutual respect`],
      underStressSelfView: nat.descriptors.slice(0, 4),
      underStressOthersView: [nat.overextended, adp.overextended],
      underStressNeeds: [`Structured calm`, `Clear priorities`],
      conflictPatterns: [`Tends to protect ${nat.focus.toLowerCase()} when pressure escalates.`],
      conflictStrategies: [`Clarify expectations early`, `Separate process critique from personal worth`],
      growthAreas: [`Balance ${nat.overextended.toLowerCase()}`],
      actionableProductivityPlan: [
        {
          title: "Unified Home-and-Work Project Command Center",
          why: "Prevents mental friction and protects continuity across locations.",
          steps: "Set up a single cloud workspace (Notion, Trello, or synced desktop folders) accessible from both home and office so projects never stall when you switch environments."
        },
        {
          title: "80% Decision & Shipping Rule",
          why: "Protects momentum without sacrificing your core standards.",
          steps: "Assign a hard timer on non-critical decisions so perfectionism only goes to top-20% high-impact tasks."
        }
      ]
    };
  }

  return {
    executiveSummary: `يجمع ملف DISC التنفيذي لـ ${name} بين النمط المتكيّف (${scoring.adaptedPattern} — ${scoring.adaptedCode4}) والنمط الفطري (${scoring.naturalPattern} — ${scoring.naturalCode4}) ضمن شخصية "${arch}".`,
    generalCharacteristics: [
      `يميل ${name} بفطرته إلى ${nat.strength}، مما يمنح المحيطين به وضوحاً وموثوقية عالية في إنجاز المهام.`,
      `في بيئة العمل الحالية، يركّز على ${adp.focus} مع الحفاظ على المعايير والاستقرار.`
    ],
    styleOverview: {
      emotionalCharacteristic: nat.emotions,
      goals: adp.needs,
      howOthersValued: nat.strength,
      influencesGroup: adp.strength,
      valueToOrganization: nat.strength,
      cautions: nat.overextended,
      underPressure: adp.overextended,
      fears: nat.fears
    },
    energyStretchNote: scoring.significantShifts.length
      ? `يوجد فارق تكيّف ملحوظ (${scoring.significantShifts.map((s) => `${s.trait}: ${s.natural}←${s.adapted}`).join("، ")}).`
      : `تكيّف مريح ومنسجم مع الطبيعة الفطرية.`,
    communicationDo: [`احترم أسلوب ${name} في ${nat.pace}`, `ركز على ${adp.focus}`],
    communicationDont: [`تجنب إثارة التوتر المرتبط بـ ${nat.fears}`],
    motivationsWants: [adp.needs, nat.needs],
    coreNeeds: [nat.needs, "وضوح التوقعات والأدوار"],
    organizationStrengths: [nat.strength, adp.strength],
    workStyleTendencies: [nat.pace, nat.priority],
    idealEnvironment: ["معايير واضحة", "احترام متبادل"],
    underStressSelfView: nat.descriptors.slice(0, 4),
    underStressOthersView: [nat.overextended, adp.overextended],
    underStressNeeds: ["تهدئة الوتيرة", "ترتيب الأولويات بوضوح"],
    conflictPatterns: [`يميل لحماية ${nat.focus} عند تصاعد الضغط.`],
    conflictStrategies: ["التعبير المبكر عن التوقعات", "فصل نقد الإجراءات عن العلاقة الشخصية"],
    growthAreas: [`موازنة ${nat.overextended}`],
    actionableProductivityPlan: [
      {
        title: "تجهيز محطة عمل ومشاريع موحّدة بين البيت والمكتب",
        why: "تمنحك هدوءاً وتحكماً وتقلل ضغط التكيّف وتسمح بمتابعة مشاريعك بسلاسة من أي مكان.",
        steps: "رتّب جهاز الكمبيوتر الشخصي وملفاتك السحابية (Google Drive / Notion / مجلدات موحدة) بحيث يمكنك إدارة ومتابعة مشاريعك من المنزل بنفس كفاءة المكتب دون تشتيت."
      },
      {
        title: "قاعدة الـ 80% لحسم القرارات وتفادي التأخير",
        why: "تحافظ على الجودة العالية في الأولويات القصوى دون تعطيل المهام اليومية.",
        steps: "حدّد سقفاً زمنياً واضحاً للتحليل في المهام الروتينية، وخصّص التدقيق العميق للمشاريع ذات الأثر الاستراتيجي فقط."
      }
    ]
  };
}

export async function generateDiscReport(payload = {}) {
  const fullName = String(payload.full_name || payload.name || "").trim();
  if (!fullName) throw new Error("Please enter the person's full name.");

  const gender = String(payload.gender || "male").toLowerCase() === "female" ? "female" : "male";
  const lang = String(payload.language || "ar").toLowerCase() === "en" ? "en" : "ar";
  const focus = ["work", "social", "family"].includes(String(payload.focus || "work").toLowerCase())
    ? String(payload.focus).toLowerCase()
    : "work";

  const scoring = scoreDiscAssessment({
    answers: payload.answers,
    directScores: payload.directScores || payload.scores || null,
    focus
  });

  const ar = lang !== "en";
  const topTendenciesSummary = scoring.tendencies
    .slice(0, 10)
    .map((t) => `${ar ? t.arName : t.enName}: Natural=${t.natural.band}(${ar ? t.natural.labelAr : t.natural.labelEn}), Adapted=${t.adapted.band}(${ar ? t.adapted.labelAr : t.adapted.labelEn})`)
    .join("; ");

  const prompt = ar
    ? `أنت مستشار معتمد رفيع المستوى في علم النفس السلوكي وتحليل DISC التنفيذي.
اكتب تقريراً شخصياً سخياً ومفصّلاً جداً ومليئاً بالأفكار العملية القابلة للتطبيق الفوري (بمستوى تقارير الكوتشينغ التنفيذي ذات الـ40 صفحة!) لـ:
- الاسم: ${fullName}
- الجنس: ${gender === "female" ? "أنثى (صيغة المؤنث بدقة تامة في كل جملة)" : "ذكر (صيغة المذكر بدقة تامة في كل جملة)"}
- مجال التركيز: ${focus === "work" ? "العمل والقيادة" : focus === "social" ? "الحياة الاجتماعية" : "الأسرة"}
- النمط المتكيّف (Graph I - في العمل): ${scoring.adaptedPattern} (${scoring.adaptedCode4}) — D:${scoring.adapted.D}, I:${scoring.adapted.I}, S:${scoring.adapted.S}, C:${scoring.adapted.C}
- النمط الفطري (Graph II - الطبيعة التلقائية): ${scoring.naturalPattern} (${scoring.naturalCode4}) — D:${scoring.natural.D}, I:${scoring.natural.I}, S:${scoring.natural.S}, C:${scoring.natural.C}
- الشخصية المركّبة: ${scoring.combinedCode} (${scoring.archetype.ar} / ${scoring.archetype.en})
- فجوات التكيّف: ${scoring.significantShifts.length ? scoring.significantShifts.map((s) => `${s.trait}: فطري ${s.natural} -> متكيّف ${s.adapted}`).join(" | ") : "توافق مريح"}
- الميول السلوكية: ${topTendenciesSummary}

قواعد صارمة:
- كن سخياً جداً بالمعلومات والعمق العملي! اذكر اسم ${fullName} بشكل طبيعي في الفقرات والنصائح.
- في قسم actionableProductivityPlan: اكتب 6 مهام عملية ملموسة ومحددة جداً لرفع إنتاجية ${fullName} وتنظيم حياته/عمله فوراً (مثل تجهيز بيئة الكمبيوتر وإدارة المشاريع السحابية بين البيت والعمل، أو نظام ترتيب الأولويات، أو تفويض المهام، أو روتين أسبوعي لتجديد الطاقة وتفادي الاحتراق الوظيفي، أو قواعد التواصل مع المدراء والزملاء — بحيث يقرأها ${fullName} ويطبقها اليوم عملياً!).
- أرجع JSON فقط مطابقاً تماماً لهذه المفاتيح:
{
  "executiveSummary": "فقرة تنفيذية قوية (4 جمل) تلخص نمط ${fullName} الفطري والمتكيّف وقيمته القيادية.",
  "generalCharacteristics": ["فقرة عميقة ومفصّلة 1 (3-4 جمل)", "فقرة 2", "فقرة 3", "فقرة 4", "فقرة 5", "فقرة 6"],
  "styleOverview": {
    "emotionalCharacteristic": "السمة العاطفية الغالبة في التعامل",
    "goals": "الأهداف الأساسية التي يسعى لها",
    "howOthersValued": "كيف يقيّم الآخرين ويقدّرهم",
    "influencesGroup": "كيف يؤثر في الفريق والمجموعة",
    "valueToOrganization": "القيمة الجوهرية التي يضيفها للمؤسسة",
    "cautions": "نقاط الحذر والانتباه",
    "underPressure": "تصرفه التلقائي تحت الضغط",
    "fears": "أبرز المخاوف السلوكية"
  },
  "energyStretchNote": "تحليل مفصّل (3-4 جمل) لفجوة التكيّف بين النمط الفطري والمتكيّف وكيفية حماية طاقته.",
  "communicationDo": ["نصيحة 1", "نصيحة 2", "نصيحة 3", "نصيحة 4", "نصيحة 5", "نصيحة 6", "نصيحة 7"],
  "communicationDont": ["تجنب 1", "تجنب 2", "تجنب 3", "تجنب 4", "تجنب 5", "تجنب 6", "تجنب 7"],
  "motivationsWants": ["محفّز 1", "محفّز 2", "محفّز 3", "محفّز 4", "محفّز 5", "محفّز 6", "محفّز 7"],
  "coreNeeds": ["احتياج 1", "احتياج 2", "احتياج 3", "احتياج 4", "احتياج 5", "احتياج 6", "احتياج 7"],
  "organizationStrengths": ["قوة 1", "قوة 2", "قوة 3", "قوة 4", "قوة 5", "قوة 6", "قوة 7"],
  "workStyleTendencies": ["سمة عمل 1", "سمة 2", "سمة 3", "سمة 4", "سمة 5", "سمة 6", "سمة 7"],
  "idealEnvironment": ["بيئة مثالية 1", "بيئة 2", "بيئة 3", "بيئة 4", "بيئة 5", "بيئة 6", "بيئة 7"],
  "underStressSelfView": ["نظرة ذاتية 1", "2", "3", "4"],
  "underStressOthersView": ["نظرة الآخرين تحت الضغط 1", "2", "3", "4"],
  "underStressNeeds": ["احتياج تحت الضغط 1", "2", "3", "4"],
  "conflictPatterns": ["نمط تصرف واقعي في الخلاف 1 (جملتان)", "نمط 2 (جملتان)", "نمط 3 (جملتان)"],
  "conflictStrategies": ["استراتيجية عملية 1 لتقليل الصراع", "استراتيجية 2", "استراتيجية 3", "استراتيجية 4"],
  "growthAreas": ["مجال تطوير عملي 1", "مجال 2", "مجال 3", "مجال 4", "مجال 5", "مجال 6", "مجال 7"],
  "actionableProductivityPlan": [
    {"title": "عنوان خطوة عملية ملموسة 1 (مثل تجهيز نظام إدارة مشاريع يعمل من البيت والعمل)", "why": "لماذا ترفع هذه الخطوة إنتاجية ${fullName} تحديداً وفق نمطه؟", "steps": "خطوات التطبيق العملي اليوم (2-3 جمل واضحة)"},
    {"title": "خطوة 2", "why": "...", "steps": "..."},
    {"title": "خطوة 3", "why": "...", "steps": "..."},
    {"title": "خطوة 4", "why": "...", "steps": "..."},
    {"title": "خطوة 5", "why": "...", "steps": "..."},
    {"title": "خطوة 6", "why": "...", "steps": "..."}
  ]
}`
    : `You are a senior executive DISC behavioral psychologist writing a generous, comprehensive 30-page-caliber personal DISC report.
Subject details:
- Name: ${fullName} (${gender}), Focus: ${focus}
- Adapted (Graph I): ${scoring.adaptedPattern} (${scoring.adaptedCode4}) — D:${scoring.adapted.D}, I:${scoring.adapted.I}, S:${scoring.adapted.S}, C:${scoring.adapted.C}
- Natural (Graph II): ${scoring.naturalPattern} (${scoring.naturalCode4}) — D:${scoring.natural.D}, I:${scoring.natural.I}, S:${scoring.natural.S}, C:${scoring.natural.C}
- Combined Style: ${scoring.combinedCode} (${scoring.archetype.en})
- Energy Stretch: ${scoring.significantShifts.length ? scoring.significantShifts.map((s) => `${s.trait}: Natural ${s.natural} -> Adapted ${s.adapted}`).join(" | ") : "Low stretch"}
- Top Tendencies: ${topTendenciesSummary}

Rules:
- Be generous, detailed, specific, and practical! Mention ${fullName} naturally.
- In actionableProductivityPlan: write 6 concrete, immediately applicable productivity & workspace/life-work tasks tailored to ${fullName}'s exact DISC graph (such as setting up a synced computer/cloud project workflow accessible from both home and office, decision cutoff timers, delegation checklists, energy recharge rituals, boundary scripts, etc.).
- Return ONLY strict JSON matching these keys:
{
  "executiveSummary": "4-sentence executive overview.",
  "generalCharacteristics": ["Detailed 3-4 sentence paragraph 1", "Paragraph 2", "Paragraph 3", "Paragraph 4", "Paragraph 5", "Paragraph 6"],
  "styleOverview": {
    "emotionalCharacteristic": "...", "goals": "...", "howOthersValued": "...", "influencesGroup": "...",
    "valueToOrganization": "...", "cautions": "...", "underPressure": "...", "fears": "..."
  },
  "energyStretchNote": "3-4 sentence practical explanation of Adapted vs Natural energy load.",
  "communicationDo": ["7 specific DO tips for communicating with ${fullName}"],
  "communicationDont": ["7 specific DON'T tips"],
  "motivationsWants": ["7 motivations"],
  "coreNeeds": ["7 core needs"],
  "organizationStrengths": ["7 strengths"],
  "workStyleTendencies": ["7 work style tendencies"],
  "idealEnvironment": ["7 ideal environment factors"],
  "underStressSelfView": ["4 items"],
  "underStressOthersView": ["4 items"],
  "underStressNeeds": ["4 items"],
  "conflictPatterns": ["3 detailed 2-sentence conflict behaviors"],
  "conflictStrategies": ["4 practical harmony strategies"],
  "growthAreas": ["7 constructive improvement areas"],
  "actionableProductivityPlan": [
    {"title": "Concrete Action Task 1", "why": "Why it fits ${fullName}'s exact DISC profile", "steps": "Clear 2-3 sentence steps to apply today"},
    {"title": "Task 2", "why": "...", "steps": "..."},
    {"title": "Task 3", "why": "...", "steps": "..."},
    {"title": "Task 4", "why": "...", "steps": "..."},
    {"title": "Task 5", "why": "...", "steps": "..."},
    {"title": "Task 6", "why": "...", "steps": "..."}
  ]
}`;

  const aiRes = await callGeminiJson(prompt);
  const narrative = aiRes.ok ? aiRes.data : buildFallbackNarrative({ name: fullName, lang, scoring });

  const dualBarSvg = buildDualBarChartSvg(scoring, lang);
  const wheelSvg = buildWheelSvg(scoring, lang);
  const tendenciesWithDetails = scoring.tendencies.map((t) => ({
    ...t,
    ...buildTendencyNarrative(t, lang),
    barSvg: buildTendencyBarSvg(t, lang)
  }));

  const adaptabilityPlaybook = ["D", "I", "S", "C"].map((k) => ({
    style: k,
    color: CORE_STYLES[k].color,
    ...CORE_STYLES[k][ar ? "ar" : "en"]
  }));

  return {
    reportType: "disc-profile",
    generatedAt: new Date().toISOString(),
    aiLive: Boolean(aiRes.ok),
    aiModel: aiRes.model || "fallback",
    person: { full_name: fullName, gender, focus, language: lang },
    scoring: { ...scoring, tendencies: tendenciesWithDetails },
    narrative,
    wordSketchFullMatrix: buildFullWordSketchMatrix(lang),
    part1Reference: {
      coreStyles: adaptabilityPlaybook,
      deeperLookMatrix: DEEPER_LOOK_MATRIX,
      communicatingWithStyles: COMMUNICATING_WITH_STYLES
    },
    part3Reference: {
      adaptModifyGuides: ADAPT_MODIFY_GUIDES,
      powerTeamTable: POWER_TEAM_TABLE
    },
    adaptabilityPlaybook,
    visuals: { dualBarSvg, wheelSvg }
  };
}
