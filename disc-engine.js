/**
 * HotGraphic DISC — Executive Individual DISC Report Engine
 * Combines exact psychometric dual-graph scoring (Adapted + Natural + 12 Tendencies + SVGs)
 * with fast 3-pool Gemini 3.5 Flash executive coaching narrative (AR/EN, Male/Female, Work/Social/Family).
 */

import { scoreDiscAssessment } from "./disc-scoring.js";
import { CORE_STYLES } from "./disc-data.js";
import { buildDualBarChartSvg, buildTendencyBarSvg, buildWheelSvg } from "./disc-svg.js";

const GEMINI_POOLS = [
  { model: "gemini-3.5-flash", disableThinking: true },
  { model: "gemini-3.5-flash-lite", disableThinking: false },
  { model: "gemini-3.1-flash-lite", disableThinking: false }
];

async function callGeminiJson(prompt, timeoutMs = 45000) {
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
        maxOutputTokens: 4096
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

function buildFallbackNarrative({ name, gender, lang, scoring }) {
  const ar = lang !== "en";
  const natStyle = scoring.primaryNatural[ar ? "ar" : "en"];
  const adpStyle = scoring.primaryAdapted[ar ? "ar" : "en"];
  const arch = ar ? scoring.archetype.ar : scoring.archetype.en;

  if (!ar) {
    return {
      executiveSummary: `${name}'s DISC profile combines an Adapted ${scoring.adaptedPattern} style (${scoring.adaptedCode4}) with a Natural ${scoring.naturalPattern} core (${scoring.naturalCode4}) — the ${arch} pattern. In ${scoring.focus} settings, ${name} leans toward ${adpStyle.focus.toLowerCase()}, while naturally operating with ${natStyle.pace.toLowerCase()} ${natStyle.priority.toLowerCase()} energy.`,
      generalCharacteristics: [
        `${name} approaches challenges through ${natStyle.strength.toLowerCase()}, bringing reliable consistency and clear behavioral rhythm.`,
        `When adapting to ${scoring.focus} demands, ${name} emphasizes ${adpStyle.needs.toLowerCase()} while protecting quality and momentum.`,
        scoring.significantShifts.length
          ? `Noticeable energy adaptation appears between Natural and Adapted graphs (${scoring.significantShifts.map((s) => `${s.trait}: ${s.natural}→${s.adapted}`).join(", ")}), showing conscious effort to meet environmental expectations.`
          : `Adapted and Natural scores align closely, allowing ${name} to operate comfortably with minimal role-stretch fatigue.`
      ],
      energyStretchNote: scoring.significantShifts.length
        ? `Significant adaptation detected (${scoring.significantShifts.map((s) => `${s.trait} ${s.natural}→${s.adapted}`).join(", ")}). Schedule regular recharge blocks so prolonged flexing doesn't cause burnout.`
        : `Low energy stretch: your work behavior aligns naturally with your core instincts.`,
      communicationDo: [
        `Respect ${name}'s preference for ${natStyle.pace.toLowerCase()} and ${natStyle.priority.toLowerCase()} discussions.`,
        `Provide clear expectations aligned with ${adpStyle.focus.toLowerCase()}.`,
        `Acknowledge ${name}'s strengths in ${natStyle.strength.toLowerCase()}.`,
        `Allow space for thoughtful feedback before rushing major decisions.`,
        `Follow through reliably on agreed timelines and commitments.`
      ],
      communicationDont: [
        `Trigger unnecessary stress around ${natStyle.fears.toLowerCase()}.`,
        `Force sudden last-minute changes without explaining the logic and impact.`,
        `Dismiss ${name}'s carefully considered observations or push aggressively.`,
        `Make vague promises without clear backup plans.`
      ],
      motivationsWants: [
        `Recognition for ${natStyle.strength.toLowerCase()} over the long term.`,
        `Access to ${adpStyle.needs.toLowerCase()}.`,
        `Working with trustworthy, competent colleagues.`
      ],
      coreNeeds: [
        `Clarity on goals, roles, and expectations.`,
        `Protection from chaotic surprises around ${natStyle.fears.toLowerCase()}.`,
        `Constructive, respectful feedback.`
      ],
      organizationStrengths: [
        `Brings ${natStyle.strength.toLowerCase()} to critical projects.`,
        `Balances ${scoring.adaptedPattern} execution with ${scoring.naturalPattern} instincts.`,
        `Maintains steady standards and practical reliability.`
      ],
      workStyleTendencies: [
        `Natural pace: ${natStyle.pace}; primary focus: ${natStyle.priority}.`,
        `Tends to evaluate situations through ${adpStyle.focus.toLowerCase()}.`,
        `Prefers structured clarity and predictable follow-through.`
      ],
      idealEnvironment: [
        `Clear standards and genuine mutual respect.`,
        `Room to leverage ${natStyle.strength.toLowerCase()}.`,
        `Low politics and transparent communication.`
      ],
      underStressSelfView: [natStyle.descriptors[0], natStyle.descriptors[1], natStyle.descriptors[2], natStyle.descriptors[3]],
      underStressOthersView: [`Over-extending ${natStyle.overextended.toLowerCase()}`, `Becoming overly guarded or tense under pressure`, `Pulling back when expectations feel unclear`],
      underStressNeeds: [`Space to reset pace`, `Clear priorities without chaos`, `Calm, respectful communication`],
      conflictStrategies: [
        `State expectations and boundaries early before frustration builds.`,
        `Separate process disagreements from personal relationships.`,
        `Clarify timelines and desired outcomes directly.`
      ],
      growthAreas: [
        `Watch for overextending strength: ${natStyle.overextended}.`,
        `Practice flexing pace and openness when collaborating with opposite DISC styles.`,
        `Set clear boundaries so you stay focused on highest-impact priorities.`
      ]
    };
  }

  return {
    executiveSummary: `يجمع ملف DISC الخاص بـ ${name} بين النمط المتكيّف (${scoring.adaptedPattern} — ${scoring.adaptedCode4}) والنمط الفطري (${scoring.naturalPattern} — ${scoring.naturalCode4}) ضمن شخصية "${arch}". في بيئة ${scoring.focus === "work" ? "العمل" : scoring.focus === "social" ? "الحياة الاجتماعية" : "الأسرة"}، يميل أسلوبه نحو ${adpStyle.focus} بينما تنبع طاقته الفطرية من ${natStyle.pace} و${natStyle.priority}.`,
    generalCharacteristics: [
      `يتعامل ${name} مع المواقف بأسلوب ${natStyle.strength}، مما يمنح المحيطين به وضوحاً وثقة وموثوقية عملية.`,
      `في بيئة ${scoring.focus === "work" ? "العمل" : "التعامل اليومي"}، يركّز على ${adpStyle.needs} مع الحفاظ على جودة الأداء واتزان الخطوات.`,
      scoring.significantShifts.length
        ? `يظهر تكيّف ملحوظ بين النمط الفطري والمتكيّف (${scoring.significantShifts.map((s) => `${s.trait}: ${s.natural}←${s.adapted}`).join("، ")})، ما يعكس وعياً بمتطلبات الدور الحالي وضرورة تجديد الطاقة بانتظام.`
        : `تنسجم درجات النمط المتكيّف والفطري بتقارب مريح، مما يقلل إجهاد التكيّف ويدعم الأداء المستدام.`
    ],
    energyStretchNote: scoring.significantShifts.length
      ? `يوجد فارق تكيّف واضح (${scoring.significantShifts.map((s) => `${s.trait}: ${s.natural}←${s.adapted}`).join("، ")}). احرص على أوقات راحة متوازنة حتى لا يسبب بذل هذا الجهد الإضافي إرهاقاً على المدى الطويل.`
      : `تكيّف مريح ومتوازن: أسلوبك الحالي منسجم بدرجة عالية مع طبيعتك الفطرية.`,
    communicationDo: [
      `احترم تفضيل ${name} لأسلوب ${natStyle.pace} و${natStyle.priority}.`,
      `قدّم له توقعات واضحة ومتسقة مع ${adpStyle.focus}.`,
      `قدّر بصدق ما يقدمه من ${natStyle.strength}.`,
      `امنحه وقتاً كافياً للمناقشة المدروسة قبل القرارات الكبرى.`,
      `التزم بالوعود والمواعيد المتفق عليها بمصداقية.`
    ],
    communicationDont: [
      `إثارة التوتر المرتبط بـ ${natStyle.fears}.`,
      `فرض تغييرات مفاجئة دون توضيح المنطق والسبب.`,
      `التقليل من ملاحظاته الدقيقة أو الضغط عليه بأسلوب هجومي.`,
      `تقديم وعود عامة دون خطة تنفيذ واقعية.`
    ],
    motivationsWants: [
      `التقدير الصادق لـ ${natStyle.strength} على المدى الطويل.`,
      `توفر بيئة تدعم ${adpStyle.needs}.`,
      `العمل مع زملاء أكفاء وصادقين.`
    ],
    coreNeeds: [
      `وضوح الأهداف والأدوار والمعايير.`,
      `الحماية من الفوضى المفاجئة المرتبطة بـ ${natStyle.fears}.`,
      `ملاحظات تطويرية هادئة وموضوعية.`
    ],
    organizationStrengths: [
      `يقدّم للمؤسسة قوة واضحة في ${natStyle.strength}.`,
      `يجمع بذكاء بين أداء ${scoring.adaptedPattern} وطبيعة ${scoring.naturalPattern}.`,
      `يحافظ على جودة ثابتة والتزام يمكن الاعتماد عليه.`
    ],
    workStyleTendencies: [
      `الوتيرة الفطرية: ${natStyle.pace}، والأولوية الأساسية: ${natStyle.priority}.`,
      `يميل لتقييم المواقف من زاوية ${adpStyle.focus}.`,
      `يفضّل الوضوح المنهجي والمتابعة المنضبطة.`
    ],
    idealEnvironment: [
      `معايير واضحة واحترام متبادل بين أعضاء الفريق.`,
      `مساحة للاستفادة من مهارته في ${natStyle.strength}.`,
      `تواصل شفاف وبيئة خالية من التوتر غير المبرر.`
    ],
    underStressSelfView: [natStyle.descriptors[0], natStyle.descriptors[1], natStyle.descriptors[2], natStyle.descriptors[3]],
    underStressOthersView: [`المبالغة في ${natStyle.overextended}`, `التحفظ الزائد أو التصلّب المؤقت تحت الضغط`, `الانسحاب الهادئ عند غياب الوضوح`],
    underStressNeeds: [`تهدئة الوتيرة لاستعادة التوازن`, `ترتيب الأولويات بوضوح دون فوضى`, `تواصل محترم وداعم`],
    conflictStrategies: [
      `التعبير المبكر عن الاحتياجات والحدود قبل تراكم الضغوط.`,
      `فصل الاختلاف حول إجراءات العمل عن العلاقة الشخصية.`,
      `توضيح التوقعات والمواعيد بدقة ومنطق.`
    ],
    growthAreas: [
      `الانتباه لعدم المبالغة في نقطة القوة: ${natStyle.overextended}.`,
      `التدرب على مرونة الوتيرة والانفتاح مع الأنماط المختلفة عنه.`,
      `تحديد أولويات واضحة وتجنب تشتيت الطاقة في التزامات زائدة.`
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
    .slice(0, 8)
    .map((t) => `${ar ? t.arName : t.enName}: Natural=${t.natural.band}(${ar ? t.natural.labelAr : t.natural.labelEn}), Adapted=${t.adapted.band}(${ar ? t.adapted.labelAr : t.adapted.labelEn})`)
    .join("; ");

  const prompt = ar
    ? `أنت مستشار معتمد في علم النفس السلوكي وتحليل أنماط DISC التنفيذي (بأسلوب احترافي عملي وإيجابي ودقيق جداً يشبه تقارير القيادة التنفيذية).
اكتب تقريراً شخصياً مخصصاً بالكامل لـ:
- الاسم: ${fullName}
- الجنس: ${gender === "female" ? "أنثى (استخدم صيغة المؤنث بالكامل بدقة)" : "ذكر (استخدم صيغة المذكر بالكامل بدقة)"}
- مجال التركيز: ${focus === "work" ? "العمل والقيادة" : focus === "social" ? "العلاقات الاجتماعية" : "الأسرة"}
- النمط المتكيّف (Graph I - في العمل): ${scoring.adaptedPattern} (${scoring.adaptedCode4}) — D:${scoring.adapted.D}, I:${scoring.adapted.I}, S:${scoring.adapted.S}, C:${scoring.adapted.C}
- النمط الفطري (Graph II - الطبيعة التلقائية): ${scoring.naturalPattern} (${scoring.naturalCode4}) — D:${scoring.natural.D}, I:${scoring.natural.I}, S:${scoring.natural.S}, C:${scoring.natural.C}
- الشخصية المركّبة: ${scoring.combinedCode} (${scoring.archetype.ar} / ${scoring.archetype.en})
- فجوات التكيّف الملحوظة: ${scoring.significantShifts.length ? scoring.significantShifts.map((s) => `${s.trait}: فطري ${s.natural} -> متكيّف ${s.adapted}`).join(" | ") : "توافق مريح بدون ضغط تكيّف عالٍ"}
- أبرز الميول السلوكية الـ12: ${topTendenciesSummary}

قواعد صارمة:
- استخدم لغة عربية فصحى سلسة، مهنية، محترمة، إيجابية ومحددة جداً (اذكر اسم ${fullName} بشكل طبيعي).
- لا تستخدم عبارات عامة أو مكررة، بل اربط كل نقطة بأرقام ${fullName} الفعلية والفارق بين النمط الفطري والمتكيّف.
- أرجع JSON فقط مطابقاً تماماً للمفاتيح التالية:
{
  "executiveSummary": "فقرة تنفيذية قوية (3-4 جمل) تلخص نمط ${fullName} الفطري والمتكيّف وأبرز قيمته.",
  "generalCharacteristics": ["فقرة وصفية عميقة 1 (3 جمل)", "فقرة وصفية عميقة 2 (3 جمل)", "فقرة وصفية عميقة 3 (3 جمل)", "فقرة وصفية عميقة 4 (3 جمل)"],
  "energyStretchNote": "تحليل عملي ذكي للفارق بين النمط الفطري والمتكيّف وكيف يحافظ على طاقته دون احتراق وظيفي.",
  "communicationDo": ["نصيحة عملية 1 للتعامل مع ${fullName}", "نصيحة 2", "نصيحة 3", "نصيحة 4", "نصيحة 5", "نصيحة 6"],
  "communicationDont": ["تصرف يجب تجنبه 1 مع ${fullName}", "تصرف 2", "تصرف 3", "تصرف 4", "تصرف 5"],
  "motivationsWants": ["دافع ومحفّز 1", "دافع 2", "دافع 3", "دافع 4", "دافع 5"],
  "coreNeeds": ["احتياج أساسي 1", "احتياج 2", "احتياج 3", "احتياج 4", "احتياج 5"],
  "organizationStrengths": ["نقطة قوة مهنية 1", "نقطة قوة 2", "نقطة قوة 3", "نقطة قوة 4", "نقطة قوة 5"],
  "workStyleTendencies": ["سمة أسلوب عمل 1", "سمة 2", "سمة 3", "سمة 4", "سمة 5"],
  "idealEnvironment": ["بيئة عمل مثالية 1", "بيئة 2", "بيئة 3", "بيئة 4", "بيئة 5"],
  "underStressSelfView": ["كيف يرى نفسه تحت الضغط 1", "2", "3", "4"],
  "underStressOthersView": ["كيف قد يراه الآخرون تحت الضغط 1", "2", "3", "4"],
  "underStressNeeds": ["ما يحتاجه تحت الضغط 1", "2", "3"],
  "conflictStrategies": ["استراتيجية عملية 1 لتقليل التوتر ورفع الانسجام", "استراتيجية 2", "استراتيجية 3"],
  "growthAreas": ["مجال تطوير إيجابي 1 (كقوة مبالغ فيها وكيفية موازنتها)", "مجال 2", "مجال 3", "مجال 4", "مجال 5"]
}`
    : `You are a senior executive DISC behavioral psychologist writing a deeply personalized, practical, corporate-grade behavioral report.
Subject details:
- Name: ${fullName} (${gender})
- Focus context: ${focus}
- Adapted Style (Graph I - Public): ${scoring.adaptedPattern} (${scoring.adaptedCode4}) — D:${scoring.adapted.D}, I:${scoring.adapted.I}, S:${scoring.adapted.S}, C:${scoring.adapted.C}
- Natural Style (Graph II - Core): ${scoring.naturalPattern} (${scoring.naturalCode4}) — D:${scoring.natural.D}, I:${scoring.natural.I}, S:${scoring.natural.S}, C:${scoring.natural.C}
- Combined Style: ${scoring.combinedCode} (${scoring.archetype.en})
- Energy Stretch Shifts: ${scoring.significantShifts.length ? scoring.significantShifts.map((s) => `${s.trait}: Natural ${s.natural} -> Adapted ${s.adapted}`).join(" | ") : "Close alignment / low stretch"}
- Top 12 Behavioral Tendencies: ${topTendenciesSummary}

Rules:
- Be specific, warm, constructive, and actionable. Refer to ${fullName} naturally.
- Tie insights directly to the exact Adapted vs Natural numbers and shifts.
- Return ONLY strict JSON matching these exact keys:
{
  "executiveSummary": "3-4 sentence executive overview of ${fullName}'s Adapted vs Natural style and core value.",
  "generalCharacteristics": ["Deep 3-sentence behavioral paragraph 1", "Paragraph 2", "Paragraph 3", "Paragraph 4"],
  "energyStretchNote": "Practical explanation of the gap between Natural and Adapted graphs and how to sustain energy.",
  "communicationDo": ["Actionable DO tip 1 when communicating with ${fullName}", "Tip 2", "Tip 3", "Tip 4", "Tip 5", "Tip 6"],
  "communicationDont": ["Actionable DON'T 1 with ${fullName}", "DON'T 2", "DON'T 3", "DON'T 4", "DON'T 5"],
  "motivationsWants": ["Motivation 1", "Motivation 2", "Motivation 3", "Motivation 4", "Motivation 5"],
  "coreNeeds": ["Core need 1", "Need 2", "Need 3", "Need 4", "Need 5"],
  "organizationStrengths": ["Strength 1", "Strength 2", "Strength 3", "Strength 4", "Strength 5"],
  "workStyleTendencies": ["Work tendency 1", "Tendency 2", "Tendency 3", "Tendency 4", "Tendency 5"],
  "idealEnvironment": ["Ideal environment factor 1", "Factor 2", "Factor 3", "Factor 4", "Factor 5"],
  "underStressSelfView": ["Self-perception 1", "2", "3", "4"],
  "underStressOthersView": ["How others may perceive them under stress 1", "2", "3", "4"],
  "underStressNeeds": ["Under stress need 1", "2", "3"],
  "conflictStrategies": ["Conflict reduction strategy 1", "Strategy 2", "Strategy 3"],
  "growthAreas": ["Constructive growth area 1 (framed as overextended strength + practical tip)", "Area 2", "Area 3", "Area 4", "Area 5"]
}`;

  const aiRes = await callGeminiJson(prompt);
  const narrative = aiRes.ok ? aiRes.data : buildFallbackNarrative({ name: fullName, gender, lang, scoring });

  // Attach crisp SVGs for all charts & 12 tendencies
  const dualBarSvg = buildDualBarChartSvg(scoring, lang);
  const wheelSvg = buildWheelSvg(scoring, lang);
  const tendenciesWithSvg = scoring.tendencies.map((t) => ({
    ...t,
    barSvg: buildTendencyBarSvg(t, lang)
  }));

  // Adaptability Playbook (4 Core Styles across Work, Sales/Service, Social, Learning)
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
    person: {
      full_name: fullName,
      gender,
      focus,
      language: lang
    },
    scoring: {
      ...scoring,
      tendencies: tendenciesWithSvg
    },
    narrative,
    adaptabilityPlaybook,
    visuals: {
      dualBarSvg,
      wheelSvg
    }
  };
}
