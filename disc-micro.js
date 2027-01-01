/**
 * HotGraphic DISC — Deterministic High-Margin Micro-Engines ($0 LLM Cost, <25ms)
 * 1) computeDiscScoreMicro ($0.05 USDC): Exact 24Q / directScores dual-graph scoring, burnout shifts, 8-Zone wheel coords, 12 tendencies & optional SVG.
 * 2) computeDiscTeamMatrixMicro ($0.25 USDC): 2-15 member HR/Team behavioral balance, missing-quadrant blind spots, Pace vs Priority ratio & full pairwise tension matrix.
 */

import { computeWheelPoint, resolveStylePattern, scoreDiscAssessment, styleCodeToApproxScores } from "./disc-scoring.js";
import { CORE_STYLES, STYLE_ARCHETYPES } from "./disc-data.js";
import { buildDualBarChartSvg } from "./disc-svg.js";

export function computeDiscScoreMicro(input = {}) {
  const ar = String(input.language || "en").toLowerCase().startsWith("ar");
  const focus = ["work", "social", "family"].includes(String(input.focus || "work").toLowerCase())
    ? String(input.focus || "work").toLowerCase()
    : "work";
  const includeSvg = Boolean(input.include_svg ?? input.includeSvg);

  const scoring = scoreDiscAssessment({
    answers: input.answers,
    directScores: input.directScores,
    focus
  });

  const adaptedPrimary = scoring.adaptedPattern[0];
  const naturalPrimary = scoring.naturalPattern[0];
  const arch = STYLE_ARCHETYPES[scoring.naturalPattern] || STYLE_ARCHETYPES[naturalPrimary] || {};

  const significantShifts = (scoring.shifts || []).filter((s) => Math.abs(s.delta) >= 18);
  const burnoutRiskLevel =
    significantShifts.some((s) => Math.abs(s.delta) >= 35)
      ? "high"
      : significantShifts.length > 0
        ? "moderate"
        : "low";

  const out = {
    ok: true,
    engine: "hotgraphic-disc-psychometric-v2",
    deterministic: true,
    llmUsed: false,
    subject: {
      name: String(input.full_name || input.name || (ar ? "المستفيد" : "Subject")).trim(),
      focus,
      language: ar ? "ar" : "en"
    },
    combinedCode: scoring.combinedCode,
    adaptedPattern: scoring.adaptedPattern,
    naturalPattern: scoring.naturalPattern,
    archetype: ar ? (arch.ar || scoring.naturalPattern) : (arch.en || scoring.naturalPattern),
    scores: {
      adapted: scoring.adapted,
      natural: scoring.natural
    },
    segments: {
      adapted: scoring.adaptedSegments,
      natural: scoring.naturalSegments
    },
    paceAndPriority: {
      adaptedPrimary: { key: adaptedPrimary, ...(ar ? CORE_STYLES[adaptedPrimary]?.ar : CORE_STYLES[adaptedPrimary]?.en) },
      naturalPrimary: { key: naturalPrimary, ...(ar ? CORE_STYLES[naturalPrimary]?.ar : CORE_STYLES[naturalPrimary]?.en) }
    },
    burnoutStretch: {
      riskLevel: burnoutRiskLevel,
      significantShifts,
      summary: significantShifts.length
        ? (ar
            ? `توجد فجوة تكيّف ملحوظة في ${significantShifts.map((s) => `${s.trait} (${s.natural} فطري ← ${s.adapted} متكيّف)`).join("، ")} — مؤشر مهم لتفادي الإرهاق المهني.`
            : `Notable adaptation stretch detected on ${significantShifts.map((s) => `${s.trait} (${s.natural} natural -> ${s.adapted} adapted)`).join(", ")} — key indicator to watch for adaptation fatigue.`)
        : (ar
            ? "نمطك المتكيّف في العمل منسجم بشكل مريح مع طبيعتك الفطرية — استنزاف التكيّف منخفض."
            : "Your adapted work style aligns smoothly with your natural wiring — low adaptation burnout load.")
    },
    wheelCoordinates: {
      adapted: scoring.adaptedPoint,
      natural: scoring.naturalPoint
    },
    tendencies: (scoring.tendencies || []).map((t) => ({
      key: t.key,
      title: ar ? t.titleAr : t.titleEn,
      natural: { score: t.natural.score, band: t.natural.band, label: ar ? t.natural.labelAr : t.natural.labelEn },
      adapted: { score: t.adapted.score, band: t.adapted.band, label: ar ? t.adapted.labelAr : t.adapted.labelEn }
    })),
    validityWarnings: scoring.validityWarnings || []
  };

  if (includeSvg) {
    out.dualBarSvg = buildDualBarChartSvg(scoring, ar ? "ar" : "en");
  }
  return out;
}

function classifyPairTension(keyA, keyB, ar) {
  const fastSet = new Set(["D", "I"]);
  const taskSet = new Set(["D", "C"]);
  const paceDiff = fastSet.has(keyA) !== fastSet.has(keyB);
  const priorityDiff = taskSet.has(keyA) !== taskSet.has(keyB);

  if (paceDiff && priorityDiff) {
    return {
      type: "pace_and_priority",
      riskScore: 3,
      label: ar ? "تكامل متقابل (اختلاف الوتيرة والأولوية)" : "Diagonal Complement (Pace + Priority Diff)",
      norm: ar
        ? "اتفقا على قرار سريع مع هامش مراجعة محدد قبل التنفيذ."
        : "Pair fast decisions with an agreed quality/people check-in window."
    };
  }
  if (paceDiff) {
    return {
      type: "pace",
      riskScore: 2,
      label: ar ? "اختلاف الوتيرة (نفس الأولوية)" : "Pace Difference (Same Priority)",
      norm: ar
        ? "احترما سرعة التنفيذ مقابل حاجة التثبّت بتحديد مواعيد واضحة."
        : "Bridge speed vs. steadiness using clear milestones and lead times."
    };
  }
  if (priorityDiff) {
    return {
      type: "priority",
      riskScore: 2,
      label: ar ? "اختلاف الأولوية (المهام مقابل الناس)" : "Priority Difference (Task vs. People)",
      norm: ar
        ? "ابدآ الاجتماع بدقيقة تواصل بشري ثم انتقلا مباشرة للأرقام والأهداف."
        : "Open meetings with brief human context, then lock concrete deliverables."
    };
  }
  return {
    type: "aligned",
    riskScore: 1,
    label: ar ? "انسجام فطري مباشر" : "Natural Alignment",
    norm: ar
      ? "تفاهم سريع — فقط عيّنا «محامي شيطان» لتجنب تكرار نفس النقاط العمياء."
      : "Effortless flow — intentionally assign a blind-spot checker before final sign-off."
  };
}

export function computeDiscTeamMatrixMicro(input = {}) {
  const ar = String(input.language || "en").toLowerCase().startsWith("ar");
  const teamName = String(input.team_name || input.teamName || (ar ? "فريق العمل" : "Team")).trim();
  const rawMembers = Array.isArray(input.members) ? input.members : [];
  if (rawMembers.length < 2 || rawMembers.length > 15) {
    throw new Error("members must be an array of 2 to 15 team members (each with name and style or scores).");
  }

  const parseValidScores = (obj, label) => {
    const out = {};
    for (const k of ["D", "I", "S", "C"]) {
      const v = Number(obj?.[k]);
      if (!Number.isFinite(v) || v < 0 || v > 100) {
        throw new Error(`${label} must include finite numeric scores (0-100) for all four traits: D, I, S, and C.`);
      }
      out[k] = Math.round(v);
    }
    return out;
  };

  const members = rawMembers.map((m, idx) => {
    const name = String(m?.name || m?.full_name || `Member ${idx + 1}`).trim();
    const role = String(m?.role || "").trim();
    let scores;
    if (m?.scores && typeof m.scores === "object") {
      scores = parseValidScores(m.scores, `${name}.scores`);
    } else if (m?.natural && typeof m.natural === "object") {
      scores = parseValidScores(m.natural, `${name}.natural`);
    } else {
      scores = styleCodeToApproxScores(m?.style || "C");
    }
    const pattern = resolveStylePattern(scores);
    const primary = pattern[0];
    const arch = STYLE_ARCHETYPES[pattern] || STYLE_ARCHETYPES[primary] || {};
    return {
      name,
      role,
      pattern,
      primary,
      archetype: ar ? arch.ar : arch.en,
      scores,
      wheelPoint: computeWheelPoint(scores),
      pace: (primary === "D" || primary === "I") ? "fast" : "measured",
      priority: (primary === "D" || primary === "C") ? "task" : "people"
    };
  });

  const n = members.length;
  const counts = { D: 0, I: 0, S: 0, C: 0 };
  let fastCount = 0;
  let taskCount = 0;
  for (const m of members) {
    counts[m.primary] += 1;
    if (m.pace === "fast") fastCount += 1;
    if (m.priority === "task") taskCount += 1;
  }

  const distribution = {};
  for (const k of ["D", "I", "S", "C"]) {
    distribution[k] = { count: counts[k], pct: Math.round((counts[k] / n) * 100) };
  }

  const missingQuadrants = ["D", "I", "S", "C"].filter((k) => counts[k] === 0);
  const dominantQuadrant = Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];

  const blindSpotDescriptions = {
    D: ar ? "نقص النمط D: قد يتأخر الحسم السريع أو تجنب المواجهات الصعبة." : "Missing D (Dominance): Risk of slow decisions or avoiding tough trade-offs.",
    I: ar ? "نقص النمط I: قد تضعف الطاقة التسويقية وبناء الحماس والإقناع." : "Missing I (Influence): Risk of under-communicating vision, morale, or stakeholder buy-in.",
    S: ar ? "نقص النمط S: قد يحدث تسارع مفرط بدون استقرار متابعة أو احتواء للفريق." : "Missing S (Steadiness): Risk of burnout, abrupt pivots, or weak process continuity.",
    C: ar ? "نقص النمط C: قد ترتفع الأخطاء التفصيلية أو غياب معايير الجودة والبيانات." : "Missing C (Conscientiousness): Risk of quality gaps, missed edge cases, or weak audit rigor."
  };

  const blindSpotAlerts = missingQuadrants.map((k) => ({ quadrant: k, alert: blindSpotDescriptions[k] }));

  const pairs = [];
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const a = members[i];
      const b = members[j];
      const t = classifyPairTension(a.primary, b.primary, ar);
      pairs.push({
        memberA: a.name,
        styleA: a.pattern,
        memberB: b.name,
        styleB: b.pattern,
        tensionType: t.type,
        frictionWeight: t.riskScore,
        label: t.label,
        workingNorm: t.norm
      });
    }
  }

  const highFrictionPairs = pairs.filter((p) => p.frictionWeight === 3);
  const alignedPairs = pairs.filter((p) => p.frictionWeight === 1);

  // Diversity health score (0-100): rewards balanced 4-quadrant coverage & balanced Pace/Priority
  const coveredQuads = 4 - missingQuadrants.length;
  const paceBalance = 1 - Math.abs(fastCount / n - 0.5) * 2;
  const prioBalance = 1 - Math.abs(taskCount / n - 0.5) * 2;
  const diversityScore = Math.round((coveredQuads / 4) * 55 + paceBalance * 22.5 + prioBalance * 22.5);

  return {
    ok: true,
    engine: "hotgraphic-disc-team-matrix-v1",
    deterministic: true,
    llmUsed: false,
    teamName,
    memberCount: n,
    diversityScore,
    dominantQuadrant,
    quadrantDistribution: distribution,
    paceBalance: { fastPct: Math.round((fastCount / n) * 100), measuredPct: Math.round(((n - fastCount) / n) * 100) },
    priorityBalance: { taskPct: Math.round((taskCount / n) * 100), peoplePct: Math.round(((n - taskCount) / n) * 100) },
    missingQuadrants,
    blindSpotAlerts,
    members,
    pairSummary: {
      totalPairs: pairs.length,
      diagonalComplementPairs: highFrictionPairs.length,
      alignedPairs: alignedPairs.length
    },
    pairwiseMatrix: pairs
  };
}
