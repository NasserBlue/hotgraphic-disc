/**
 * HotGraphic DISC — Two-Person Team, Manager, Partner & Relationship Compatibility Engine
 * Computes exact Pace & Priority Tension Matrix + Dual-Plot DISC Wheel SVG + 6 Practical Positive Playbook Sections.
 */

import { computeWheelPoint, resolveStylePattern, styleCodeToApproxScores } from "./disc-scoring.js";
import { CORE_STYLES, STYLE_ARCHETYPES } from "./disc-data.js";
import { buildMatchWheelSvg } from "./disc-svg.js";

const GEMINI_POOLS = [
  { model: "gemini-3.5-flash", disableThinking: true },
  { model: "gemini-3.5-flash-lite", disableThinking: false },
  { model: "gemini-3.1-flash-lite", disableThinking: false }
];

function normalizePerson(p, fallbackName) {
  const name = String(p?.full_name || p?.name || fallbackName).trim();
  const gender = String(p?.gender || "male").toLowerCase() === "female" ? "female" : "male";
  let scores;
  if (p?.scores && typeof p.scores.D === "number") {
    scores = { D: p.scores.D, I: p.scores.I, S: p.scores.S, C: p.scores.C };
  } else {
    scores = styleCodeToApproxScores(p?.style || "C");
  }
  const pattern = resolveStylePattern(scores);
  const primaryKey = pattern[0];
  return {
    full_name: name,
    gender,
    scores,
    pattern,
    primaryKey,
    primary: CORE_STYLES[primaryKey],
    archetype: STYLE_ARCHETYPES[pattern] || STYLE_ARCHETYPES[primaryKey],
    point: computeWheelPoint(scores)
  };
}

function computeTensionMatrix(pA, pB, lang = "ar") {
  const ar = lang !== "en";
  const fastSet = new Set(["D", "I"]);
  const taskSet = new Set(["D", "C"]);

  const paceDiff = fastSet.has(pA.primaryKey) !== fastSet.has(pB.primaryKey);
  const priorityDiff = taskSet.has(pA.primaryKey) !== taskSet.has(pB.primaryKey);

  let type, labelEn, labelAr, summaryEn, summaryAr;
  if (paceDiff && priorityDiff) {
    type = "pace_and_priority";
    labelEn = "Pace & Priority Complement (Diagonal Pair)";
    labelAr = "تكامل الوتيرة والأولوية (ثنائي متقابل متكامل)";
    summaryEn = "You operate at different speeds and focus on opposite priorities — huge blind-spot coverage when you adapt consciously!";
    summaryAr = "تعملان بوتيرة مختلفة وأولويات مختلفة (المهام مقابل الناس) — وهذا يمنحكما تغطية مذهلة لنقاط القوة العمياء بمجرد تطبيق التكيّف الواعي!";
  } else if (paceDiff) {
    type = "pace";
    labelEn = "Pace Difference (Same Priority, Different Speed)";
    labelAr = "اختلاف الوتيرة (نفس الأولوية، سرعة تنفيذ مختلفة)";
    summaryEn = "You share the same core priority (both Task or both People), while balancing fast momentum with careful steadiness.";
    summaryAr = "تتشابهان في الأولوية الأساسية (كلاكما يركز على المهام أو العلاقات)، وتتكاملان بين سرعة المبادرة وهدوء التدقيق.";
  } else if (priorityDiff) {
    type = "priority";
    labelEn = "Priority Difference (Same Speed, Task vs. People)";
    labelAr = "اختلاف الأولوية (نفس الوتيرة، مهام مقابل علاقات)";
    summaryEn = "You naturally move at a matching rhythm while covering both task accuracy/results and human warmth.";
    summaryAr = "تتحركان بنفس الوتيرة المريحة، بينما يغطي أحدكما جانب المهام والآخر جانب العلاقات والانسجام.";
  } else {
    type = "aligned";
    labelEn = "Natural Alignment (Shared Pace & Priority)";
    labelAr = "انسجام فطري مباشر (نفس الوتيرة والأولوية)";
    summaryEn = "Effortless understanding and smooth communication — just watch out for sharing the same blind spots!";
    summaryAr = "تفاهم سريع وسلس وتوافق في الإيقاع — كل ما تحتاجانه هو الانتباه لعدم تكرار نفس النقاط العمياء معاً.";
  }

  return {
    type,
    paceDiff,
    priorityDiff,
    label: ar ? labelAr : labelEn,
    summary: ar ? summaryAr : summaryEn
  };
}

export async function generateDiscMatchReport(payload = {}) {
  const lang = String(payload.language || "ar").toLowerCase() === "en" ? "en" : "ar";
  const ar = lang !== "en";
  const relType = String(payload.relationship_type || "coworkers").toLowerCase();
  const relLabels = {
    manager_employee: ar ? "مدير وموظف" : "Manager & Employee",
    coworkers: ar ? "زملاء عمل / فريق" : "Coworkers / Team",
    partners: ar ? "شركاء عمل / مشروع" : "Business Partners",
    sales_client: ar ? "مبيعات وعميل" : "Sales & Client",
    couple_family: ar ? "شريك حياة / أسرة" : "Couple / Family"
  };
  const relLabel = relLabels[relType] || relLabels.coworkers;

  const personA = normalizePerson(payload.person_a, ar ? "الشخص الأول" : "Person A");
  const personB = normalizePerson(payload.person_b, ar ? "الشخص الثاني" : "Person B");
  if (!personA.full_name || !personB.full_name) {
    throw new Error("Both Person A and Person B names are required.");
  }

  const tension = computeTensionMatrix(personA, personB, lang);
  const wheelSvg = buildMatchWheelSvg({
    nameA: personA.full_name,
    styleA: personA.pattern,
    pointA: personA.point,
    nameB: personB.full_name,
    styleB: personB.pattern,
    pointB: personB.point,
    lang
  });

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const prompt = ar
    ? `أنت خبير معتمد في تحليل فرق العمل وتوافق أنماط DISC (بأسلوب عملي، إيجابي، بدون نسب مئوية محبطة، ومركّز على القاعدة البلاتينية: عامل الآخرين بالطريقة التي يفضّلونها).
اصنع دليل تفاهم وتكامل عملي بين:
- الطرف الأول: ${personA.full_name} (${personA.gender === "female" ? "أنثى" : "ذكر"}) — نمط DISC: ${personA.pattern} (${personA.archetype.ar}) — D:${personA.scores.D}, I:${personA.scores.I}, S:${personA.scores.S}, C:${personA.scores.C}
- الطرف الثاني: ${personB.full_name} (${personB.gender === "female" ? "أنثى" : "ذكر"}) — نمط DISC: ${personB.pattern} (${personB.archetype.ar}) — D:${personB.scores.D}, I:${personB.scores.I}, S:${personB.scores.S}, C:${personB.scores.C}
- سياق العلاقة: ${relLabel}
- تحليل الوتيرة والأولوية: ${tension.label} — ${tension.summary}

أرجع JSON فقط بالمفاتيح التالية باللغة العربية السلسة والمهنية:
{
  "headline": "عنوان مشوّق وإيجابي يلخص كيمياء هذا الثنائي في سياق ${relLabel}",
  "synergyOverview": "فقرة واضحة (3-4 جمل) تشرح كيف يكمل ${personA.full_name} و${personB.full_name} بعضهما في ${relLabel}.",
  "howATreatsB": ["نصيحة عملية 1 لـ ${personA.full_name} عند التعامل مع ${personB.full_name}", "نصيحة 2", "نصيحة 3", "نصيحة 4"],
  "howBTreatsA": ["نصيحة عملية 1 لـ ${personB.full_name} عند التعامل مع ${personA.full_name}", "نصيحة 2", "نصيحة 3", "نصيحة 4"],
  "frictionPoints": [
    {"trigger": "موقف واقعي شائع في ${relLabel}", "whyItHappens": "السبب السلوكي (وتيرة/أولوية) بلطف وحيادية", "smartFix": "الحل العملي السريع لكلا الطرفين"},
    {"trigger": "موقف واقعي 2", "whyItHappens": "السبب السلوكي", "smartFix": "الحل العملي"},
    {"trigger": "موقف واقعي 3", "whyItHappens": "السبب السلوكي", "smartFix": "الحل العملي"}
  ],
  "powerTeamGains": ["مكسب مشترك نادر 1 يصنعانه معاً", "مكسب 2", "مكسب 3", "مكسب 4"],
  "sharedBlindSpots": ["نقطة عمياء أو توازن يجب الانتباه له معاً 1", "نقطة 2"],
  "goldenAgreement": "قاعدة ذهبية قصيرة ومؤثرة يتفق عليها ${personA.full_name} و${personB.full_name} لتطوير العمل أو العلاقة."
}`
    : `You are an executive DISC team & communication specialist creating a 100% positive, practical zero-score compatibility & adaptation guide.
Pair details:
- Person A: ${personA.full_name} (${personA.gender}) — DISC ${personA.pattern} (${personA.archetype.en}) — D:${personA.scores.D}, I:${personA.scores.I}, S:${personA.scores.S}, C:${personA.scores.C}
- Person B: ${personB.full_name} (${personB.gender}) — DISC ${personB.pattern} (${personB.archetype.en}) — D:${personB.scores.D}, I:${personB.scores.I}, S:${personB.scores.S}, C:${personB.scores.C}
- Context: ${relLabel}
- Pace & Priority Analysis: ${tension.label} — ${tension.summary}

Return ONLY strict JSON:
{
  "headline": "Positive, crisp headline summarizing this pair's synergy in ${relLabel}",
  "synergyOverview": "3-4 sentence overview of how ${personA.full_name} and ${personB.full_name} complement each other.",
  "howATreatsB": ["Practical adaptation tip 1 for ${personA.full_name} with ${personB.full_name}", "Tip 2", "Tip 3", "Tip 4"],
  "howBTreatsA": ["Practical adaptation tip 1 for ${personB.full_name} with ${personA.full_name}", "Tip 2", "Tip 3", "Tip 4"],
  "frictionPoints": [
    {"trigger": "Realistic ${relLabel} moment 1", "whyItHappens": "Objective pace/priority cause", "smartFix": "Concrete win-win adjustment"},
    {"trigger": "Realistic moment 2", "whyItHappens": "Objective cause", "smartFix": "Concrete adjustment"},
    {"trigger": "Realistic moment 3", "whyItHappens": "Objective cause", "smartFix": "Concrete adjustment"}
  ],
  "powerTeamGains": ["Mutual strength/gain 1", "Gain 2", "Gain 3", "Gain 4"],
  "sharedBlindSpots": ["Shared blind spot to watch together 1", "Blind spot 2"],
  "goldenAgreement": "One memorable working agreement for ${personA.full_name} & ${personB.full_name}."
}`;

  let aiLive = false;
  let aiModel = "fallback";
  let guide = null;

  if (apiKey) {
    for (const pool of GEMINI_POOLS) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 45000);
      try {
        const generationConfig = { temperature: 0.55, responseMimeType: "application/json", maxOutputTokens: 3500 };
        if (pool.disableThinking) generationConfig.thinkingConfig = { thinkingBudget: 0 };
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(pool.model)}:generateContent?key=${encodeURIComponent(apiKey)}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            signal: controller.signal,
            body: JSON.stringify({ contents: [{ role: "user", parts: [{ text: prompt }] }], generationConfig })
          }
        );
        const data = await res.json();
        if (!res.ok) continue;
        const parts = data.candidates?.[0]?.content?.parts || [];
        const text = parts.find((p) => !p.thought && typeof p.text === "string")?.text || parts[0]?.text || "";
        guide = JSON.parse(text.replace(/^```json\s*/i, "").replace(/```\s*$/, "").trim());
        aiLive = true;
        aiModel = pool.model;
        break;
      } catch {} finally {
        clearTimeout(timer);
      }
    }
  }

  if (!guide) {
    guide = {
      headline: ar ? `تكامل ${personA.full_name} (${personA.pattern}) مع ${personB.full_name} (${personB.pattern})` : `${personA.full_name} (${personA.pattern}) + ${personB.full_name} (${personB.pattern}) Synergy`,
      synergyOverview: tension.summary,
      howATreatsB: [ar ? `راعِ أسلوب ${personB.full_name} (${personB.primary.ar.pace} و${personB.primary.ar.priority}).` : `Adapt to ${personB.full_name}'s ${personB.primary.en.pace} & ${personB.primary.en.priority} style.`],
      howBTreatsA: [ar ? `راعِ أسلوب ${personA.full_name} (${personA.primary.ar.pace} و${personA.primary.ar.priority}).` : `Adapt to ${personA.full_name}'s ${personA.primary.en.pace} & ${personA.primary.en.priority} style.`],
      frictionPoints: [],
      powerTeamGains: [],
      sharedBlindSpots: [],
      goldenAgreement: tension.summary
    };
  }

  return {
    reportType: "disc-match",
    generatedAt: new Date().toISOString(),
    aiLive,
    aiModel,
    language: lang,
    relationship_type: relType,
    relationship_label: relLabel,
    personA,
    personB,
    tension,
    guide,
    visuals: { wheelSvg }
  };
}
