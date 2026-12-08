/**
 * HotGraphic DISC — Dual-Graph Psychometric Scoring & 12-Tendencies Engine
 *
 * Computes:
 * - Graph I (Adapted Style — from MOST picks) -> 0..100 per D/I/S/C + 1..6 Word Sketch segments
 * - Graph II (Natural Style — from inverted LEAST picks) -> 0..100 per D/I/S/C + 1..6 Word Sketch segments
 * - Composite / Overall Style Code (e.g., "C/Sc" where Adapted=C, Natural=Sc)
 * - Energy Stretch Gap Analysis (detects when Adapted deviates >=22 points from Natural)
 * - 8-Zone Behavioral Pattern Wheel (x, y coordinates for both Natural ● and Adapted ★)
 * - 12 Behavioral Tendencies (Natural & Adapted positions -100..+100 + HI/HM/MOD/LM/LOW bands)
 */

import { DISC_QUESTIONS, resolveAnswerTrait } from "./disc-questions.js";
import { BEHAVIORAL_TENDENCIES_META, CORE_STYLES, STYLE_ARCHETYPES, WORD_SKETCH } from "./disc-data.js";

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, Math.round(n)));
}

/**
 * Calibrated psychometric lookup curve converting raw 0..24 forced-choice counts
 * into a realistic 0..100 DISC intensity score (midline = 50 around average 6/24 picks).
 *
 * Why non-linear? In a 24-question 4-option ipsative test, the expected average per trait is 6.0.
 * - Raw 0 -> ~5, Raw 3 -> ~27, Raw 6 -> ~50 (Midline), Raw 9 -> ~72, Raw 12 -> ~87, Raw 16+ -> ~98.
 */
function rawMostToScore(count) {
  const table = [
    5,  // 0
    12, // 1
    19, // 2
    27, // 3
    35, // 4
    42, // 5
    50, // 6 (exact average = midline)
    58, // 7
    65, // 8
    72, // 9
    78, // 10
    83, // 11
    87, // 12
    90, // 13
    93, // 14
    95, // 15
    97, // 16
    98, // 17
    99  // 18+
  ];
  const idx = clamp(count, 0, table.length - 1);
  return table[idx];
}

/**
 * For Natural Style (Graph II), fewer "Least like me" picks = HIGHER natural trait!
 * - Least 0 -> ~96, Least 2 -> ~82, Least 4 -> ~66, Least 6 -> ~50 (Midline), Least 9 -> ~28, Least 13+ -> ~8.
 */
function rawLeastToScore(leastCount) {
  const table = [
    96, // 0 least picks -> very high natural trait
    89, // 1
    82, // 2
    74, // 3
    66, // 4
    58, // 5
    50, // 6 (average = midline)
    42, // 7
    35, // 8
    28, // 9
    22, // 10
    17, // 11
    13, // 12
    10, // 13
    8,  // 14
    6,  // 15
    5   // 16+
  ];
  const idx = clamp(leastCount, 0, table.length - 1);
  return table[idx];
}

export function scoreToSegment(score) {
  if (score >= 84) return 6;
  if (score >= 67) return 5;
  if (score >= 50) return 4;
  if (score >= 34) return 3;
  if (score >= 17) return 2;
  return 1;
}

/**
 * Determines 1- or 2-letter DISC pattern code (e.g., "C", "Sc", "Di") from 0..100 scores.
 */
export function resolveStylePattern(scores) {
  const sorted = ["D", "I", "S", "C"]
    .map((k) => ({ k, v: scores[k] }))
    .sort((a, b) => b.v - a.v);

  const top = sorted[0];
  const second = sorted[1];
  // Include secondary letter if >= 50 AND within 28 points of top (or top is < 62 and second >= 48)
  if (second.v >= 50 && (top.v - second.v <= 28 || (top.v < 62 && second.v >= 48))) {
    return `${top.k}${second.k.toLowerCase()}`;
  }
  return top.k;
}

/**
 * Maps D,I,S,C (0..100) into 2D Behavioral Pattern Wheel coordinates (-1..+1):
 * - X axis (Directness / Pace): right (+) = Direct/Fast (D + I), left (-) = Indirect/Slow (C + S)
 * - Y axis (Guarded vs Open / Task vs People): top (+) = Guarded/Task (C + D), bottom (-) = Open/People (S + I)
 */
export function computeWheelPoint(scores) {
  const direct = (scores.D + scores.I) / 2;
  const indirect = (scores.C + scores.S) / 2;
  const task = (scores.D + scores.C) / 2;
  const people = (scores.I + scores.S) / 2;

  const rawX = (direct - indirect) / 55;
  const rawY = (task - people) / 55;
  const mag = Math.hypot(rawX, rawY);
  const scale = mag > 0.92 ? 0.92 / mag : 1;
  return {
    x: Number((rawX * scale).toFixed(3)),
    y: Number((rawY * scale).toFixed(3))
  };
}

/**
 * Computes frequency band & directional label for a -100..+100 tendency score.
 */
function classifyTendency(val, meta) {
  const abs = Math.abs(val);
  let band = "MOD";
  if (abs >= 55) band = "HI";
  else if (abs >= 32) band = "HM";
  else if (abs >= 16) band = "MOD";
  else if (abs >= 8) band = "LM";
  else band = "LOW";

  const side = val >= 14 ? "right" : val <= -14 ? "left" : "situational";
  return {
    score: clamp(val, -100, 100),
    band,
    side,
    labelEn: side === "right" ? meta.rightEn : side === "left" ? meta.leftEn : "Situational",
    labelAr: side === "right" ? meta.rightAr : side === "left" ? meta.leftAr : "متوازن حسب الموقف"
  };
}

/**
 * Derives all 12 Behavioral Tendencies mathematically from D, I, S, C scores (-100 left .. +100 right).
 */
function computeTendencyVector(s) {
  return {
    change_orientation: ((s.S * 0.65 + s.C * 0.35) - (s.D * 0.6 + s.I * 0.4)) * 1.15,
    decision_style:     ((s.C * 0.6 + s.S * 0.4) - (s.D * 0.55 + s.I * 0.45)) * 1.15,
    prioritizing:       (s.C - s.D) * 1.1,
    work_process:       (s.S - s.C) * 1.1,
    reasoning:          ((s.C * 0.7 + s.D * 0.3) - (s.I * 0.6 + s.S * 0.4)) * 1.15,
    building_rapport:   ((s.I * 0.6 + s.S * 0.4) - (s.D * 0.6 + s.C * 0.4)) * 1.15,
    self_reliance:      ((s.D * 0.65 + s.C * 0.35) - (s.I * 0.5 + s.S * 0.5)) * 1.15,
    openness:           ((s.I * 0.7 + s.S * 0.3) - (s.C * 0.7 + s.D * 0.3)) * 1.15,
    accuracy:           (s.C - s.S) * 1.1,
    providing_instruction: (s.D - s.C) * 1.1,
    client_interaction: (s.I - s.S) * 1.1,
    personal_drive:     ((s.D * 0.65 + s.I * 0.35) - (s.S * 0.65 + s.C * 0.35)) * 1.15
  };
}

export function computeTwelveTendencies(naturalScores, adaptedScores) {
  const natVec = computeTendencyVector(naturalScores);
  const adpVec = computeTendencyVector(adaptedScores);

  return BEHAVIORAL_TENDENCIES_META.map((meta) => {
    const natural = classifyTendency(natVec[meta.key], meta);
    const adapted = classifyTendency(adpVec[meta.key], meta);
    const strengthOrder = Math.max(Math.abs(natural.score), Math.abs(adapted.score));
    return {
      ...meta,
      natural,
      adapted,
      strengthOrder
    };
  }).sort((a, b) => b.strengthOrder - a.strengthOrder);
}

/**
 * Main Psychometric Scoring Entry Point
 * Accepts EITHER:
 * - `answers`: Array of 24 `{ id: 1..24, most: "1_0"|"D", least: "1_2"|"S" }`
 * - OR `directScores`: `{ adapted: {D,I,S,C}, natural: {D,I,S,C} }` (for AI agents or users importing existing DISC scores)
 */
export function scoreDiscAssessment({ answers = [], directScores = null, focus = "work" } = {}) {
  let adapted, natural;
  let rawCounts = null;
  let validityWarnings = [];

  if (directScores && directScores.adapted) {
    const norm = (obj) => ({
      D: clamp(Number(obj?.D ?? 50), 1, 99),
      I: clamp(Number(obj?.I ?? 50), 1, 99),
      S: clamp(Number(obj?.S ?? 50), 1, 99),
      C: clamp(Number(obj?.C ?? 50), 1, 99)
    });
    adapted = norm(directScores.adapted);
    natural = norm(directScores.natural || directScores.adapted);
  } else {
    if (!Array.isArray(answers) || answers.length < 24) {
      throw new Error(`Please answer all 24 DISC questions (received ${Array.isArray(answers) ? answers.length : 0}/24).`);
    }
    const mostCounts = { D: 0, I: 0, S: 0, C: 0 };
    const leastCounts = { D: 0, I: 0, S: 0, C: 0 };
    const seenIds = new Set();

    for (const row of answers) {
      const qid = Number(row.id);
      if (!qid || seenIds.has(qid)) continue;
      seenIds.add(qid);

      const mTrait = resolveAnswerTrait(qid, row.most);
      const lTrait = resolveAnswerTrait(qid, row.least);
      if (!mTrait || !lTrait) {
        throw new Error(`Question #${qid} is missing a valid Most or Least choice.`);
      }
      if (mTrait === lTrait) {
        throw new Error(`Question #${qid}: Most and Least choices must be different.`);
      }
      mostCounts[mTrait] += 1;
      leastCounts[lTrait] += 1;
    }

    if (seenIds.size < 24) {
      throw new Error(`All 24 unique questions must be answered (got ${seenIds.size}/24).`);
    }

    adapted = {
      D: rawMostToScore(mostCounts.D),
      I: rawMostToScore(mostCounts.I),
      S: rawMostToScore(mostCounts.S),
      C: rawMostToScore(mostCounts.C)
    };
    natural = {
      D: rawLeastToScore(leastCounts.D),
      I: rawLeastToScore(leastCounts.I),
      S: rawLeastToScore(leastCounts.S),
      C: rawLeastToScore(leastCounts.C)
    };
    rawCounts = { most: mostCounts, least: leastCounts };

    // Quality check: detect flat/inconsistent responding
    const spread = Math.max(...Object.values(adapted)) - Math.min(...Object.values(adapted));
    if (spread < 18) {
      validityWarnings.push("Responses were unusually flat across all 4 styles — results reflect a situational/transitional profile.");
    }
  }

  const adaptedSegments = {
    D: scoreToSegment(adapted.D),
    I: scoreToSegment(adapted.I),
    S: scoreToSegment(adapted.S),
    C: scoreToSegment(adapted.C)
  };
  const naturalSegments = {
    D: scoreToSegment(natural.D),
    I: scoreToSegment(natural.I),
    S: scoreToSegment(natural.S),
    C: scoreToSegment(natural.C)
  };

  const adaptedPattern = resolveStylePattern(adapted);
  const naturalPattern = resolveStylePattern(natural);
  const combinedCode = adaptedPattern === naturalPattern ? naturalPattern : `${adaptedPattern}/${naturalPattern}`;

  const primaryNaturalLetter = naturalPattern[0];
  const primaryAdaptedLetter = adaptedPattern[0];
  const archetype = STYLE_ARCHETYPES[naturalPattern] || STYLE_ARCHETYPES[primaryNaturalLetter];
  const adaptedArchetype = STYLE_ARCHETYPES[adaptedPattern] || STYLE_ARCHETYPES[primaryAdaptedLetter];

  // Energy Stretch Analysis (difference between Adapted and Natural)
  const shifts = ["D", "I", "S", "C"].map((k) => ({
    trait: k,
    natural: natural[k],
    adapted: adapted[k],
    delta: adapted[k] - natural[k]
  }));
  const significantShifts = shifts.filter((x) => Math.abs(x.delta) >= 20);
  const totalShiftLoad = shifts.reduce((acc, x) => acc + Math.abs(x.delta), 0);
  const stretchLevel = totalShiftLoad >= 75 ? "high" : totalShiftLoad >= 40 ? "moderate" : "low";

  const wordSketchAdapted = {
    D: { segment: adaptedSegments.D, ...WORD_SKETCH.D[adaptedSegments.D] },
    I: { segment: adaptedSegments.I, ...WORD_SKETCH.I[adaptedSegments.I] },
    S: { segment: adaptedSegments.S, ...WORD_SKETCH.S[adaptedSegments.S] },
    C: { segment: adaptedSegments.C, ...WORD_SKETCH.C[adaptedSegments.C] }
  };
  const wordSketchNatural = {
    D: { segment: naturalSegments.D, ...WORD_SKETCH.D[naturalSegments.D] },
    I: { segment: naturalSegments.I, ...WORD_SKETCH.I[naturalSegments.I] },
    S: { segment: naturalSegments.S, ...WORD_SKETCH.S[naturalSegments.S] },
    C: { segment: naturalSegments.C, ...WORD_SKETCH.C[naturalSegments.C] }
  };

  const tendencies = computeTwelveTendencies(natural, adapted);

  return {
    focus: ["work", "social", "family"].includes(focus) ? focus : "work",
    adapted,
    natural,
    adaptedSegments,
    naturalSegments,
    adaptedCode4: `${adaptedSegments.D}${adaptedSegments.I}${adaptedSegments.S}${adaptedSegments.C}`,
    naturalCode4: `${naturalSegments.D}${naturalSegments.I}${naturalSegments.S}${naturalSegments.C}`,
    adaptedPattern,
    naturalPattern,
    combinedCode,
    primaryNatural: CORE_STYLES[primaryNaturalLetter],
    primaryAdapted: CORE_STYLES[primaryAdaptedLetter],
    archetype,
    adaptedArchetype,
    wheelAdapted: computeWheelPoint(adapted),
    wheelNatural: computeWheelPoint(natural),
    shifts,
    significantShifts,
    stretchLevel,
    wordSketchAdapted,
    wordSketchNatural,
    tendencies,
    rawCounts,
    validityWarnings
  };
}

/**
 * Helper to convert a short style code like "D", "Sc", "Di" into representative 0..100 scores
 * (used in Tab 2 when someone knows a teammate's DISC style letter without running 24 questions!).
 */
export function styleCodeToApproxScores(code) {
  const clean = String(code || "C").trim();
  const base = { D: 32, I: 34, S: 34, C: 34 };
  const primary = clean[0]?.toUpperCase();
  const secondary = clean[1]?.toUpperCase();
  if (["D", "I", "S", "C"].includes(primary)) base[primary] = 84;
  if (["D", "I", "S", "C"].includes(secondary) && secondary !== primary) base[secondary] = 66;
  return base;
}
