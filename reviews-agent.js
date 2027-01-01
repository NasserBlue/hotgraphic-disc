/**
 * HotGraphic — AI Review Moderation & Consensus Summary Agent
 * - Screens submitted verified-reader reviews for spam, profanity, ads, or gibberish ONLY
 *   (honest constructive criticism is ALWAYS allowed and auto-published!)
 * - Clean reviews publish immediately (`status: "approved"`).
 * - Suspicious/abusive reviews are held (`status: "flagged"`) for Owner Admin approval/deletion.
 * - Generates a live bilingual AI Consensus Summary from approved verified reviews.
 */

import { callAiJson } from "./ai-failover.js";

function quickRuleCheck(text) {
  const s = String(text || "").trim();
  if (!s) return { flag: false, reason: "" };
  // Block obvious spam links / promo URLs
  if (/(https?:\/\/|www\.|\.com\/|\.net\/|t\.me\/|wa\.me\/|bit\.ly)/i.test(s)) {
    return { flag: true, reason: "Contains external link / possible spam" };
  }
  // Block extreme repeated characters gibberish (e.g. aaaaaaaaaaa or 1111111111)
  if (/(.)\1{9,}/.test(s)) {
    return { flag: true, reason: "Repeated character spam / gibberish" };
  }
  // Block common explicit profanity (EN & AR)
  if (/\b(fuck|shit|bitch|asshole|whore|porn|viagra|casino|crypto\s*scam)\b/i.test(s) || /(كلب\s*ابن|قحبة|شرموط|عاهرة|ابن\s*الكلب|يلعن\s*امك|كس\s*امك)/i.test(s)) {
    return { flag: true, reason: "Abusive or profane language detected" };
  }
  return { flag: false, reason: "" };
}

async function callGeminiJson(prompt, timeoutMs = 15000) {
  const res = await callAiJson({ prompt, temperature: 0.25, maxTokens: 1024, timeoutMs });
  return res.ok ? res.data : null;
}

export async function moderateReviewWithAI({
  rating,
  accuracyRating,
  accuratePoint = "",
  attentionPoint = "",
  actionTaken = "",
  displayName = "",
  productName = "HotGraphic DISC"
}) {
  const combined = [displayName, accuratePoint, attentionPoint, actionTaken].filter(Boolean).join(" | ");
  const rule = quickRuleCheck(combined);
  if (rule.flag) {
    return { status: "flagged", flagReason: rule.reason, aiChecked: true };
  }

  // If user only submitted star ratings with no text, auto-approve immediately
  if (combined.replace(/\s+/g, "").length < 3) {
    return { status: "approved", flagReason: "", aiChecked: true };
  }

  const prompt = `You are a fair, honest moderation agent for ${productName} verified customer reviews.
Decide ONLY whether this review is spam, advertising, hate speech, severe profanity, or meaningless keyboard-mash gibberish.
IMPORTANT: Honest critical feedback or low ratings (1-3 stars) are VALUABLE and must be APPROVED (isSpamOrAbuse = false).
Only flag genuine spam, links, abuse, profanity, or nonsensical gibberish.

Review data:
- Rating: ${rating}/5, Accuracy: ${accuracyRating}/5
- Display Name: ${displayName || "Anonymous"}
- Most accurate insight: ${accuratePoint || "(none)"}
- Needs attention / blind spot: ${attentionPoint || "(none)"}
- Real help / action taken: ${actionTaken || "(none)"}

Return ONLY valid JSON:
{
  "isSpamOrAbuse": false,
  "flagReason": "",
  "sentiment": "positive" | "mixed" | "constructive"
}`;

  const parsed = await callGeminiJson(prompt, 12000);
  if (parsed && typeof parsed.isSpamOrAbuse === "boolean") {
    return {
      status: parsed.isSpamOrAbuse ? "flagged" : "approved",
      flagReason: parsed.isSpamOrAbuse ? String(parsed.flagReason || "Flagged by AI moderator").slice(0, 180) : "",
      sentiment: parsed.sentiment || "positive",
      aiChecked: true
    };
  }
  return { status: "approved", flagReason: "", sentiment: "positive", aiChecked: false };
}

export function computeReviewMetrics(approvedReviews = []) {
  const count = approvedReviews.length;
  if (!count) {
    return { count: 0, avgRating: 0, avgAccuracy: 0, accuracyPct: 0 };
  }
  const sumR = approvedReviews.reduce((acc, r) => acc + (Number(r.rating) || 5), 0);
  const sumA = approvedReviews.reduce((acc, r) => acc + (Number(r.accuracyRating) || Number(r.rating) || 5), 0);
  const avgRating = Number((sumR / count).toFixed(1));
  const avgAccuracy = Number((sumA / count).toFixed(1));
  const accuracyPct = Math.round((avgAccuracy / 5) * 100);
  return { count, avgRating, avgAccuracy, accuracyPct };
}

export async function summarizeReviewsWithAI(approvedReviews = [], productName = "HotGraphic DISC") {
  const metrics = computeReviewMetrics(approvedReviews);
  if (!approvedReviews.length) {
    return {
      ...metrics,
      summaryAr: "",
      summaryEn: "",
      topThemesAr: [],
      topThemesEn: [],
      updatedAt: new Date().toISOString()
    };
  }

  const sampleText = approvedReviews
    .slice(0, 25)
    .map(
      (r, i) =>
        `#${i + 1} (${r.rating}/5, Accuracy ${r.accuracyRating}/5, Badge: ${r.styleBadge || "Reader"}): Accurate="${r.accuratePoint || ""}" | Attention="${r.attentionPoint || ""}" | Action="${r.actionTaken || ""}"`
    )
    .join("\n");

  const prompt = `You are an objective AI Review Analyst summarizing REAL verified reader reviews for ${productName}.
Never invent facts not present in the reviews below. Be honest, balanced, concise, and helpful for prospective buyers deciding whether to trust the report.

Metrics: ${metrics.count} verified reviews · Average ${metrics.avgRating}/5 · Accuracy ${metrics.accuracyPct}%.
Reviews:
${sampleText}

Return ONLY valid JSON:
{
  "summaryAr": "2-sentence natural Arabic consensus summary of what readers found most accurate, helpful, or worth noting.",
  "summaryEn": "2-sentence natural English consensus summary of what readers found most accurate, helpful, or worth noting.",
  "topThemesAr": ["Short Arabic takeaway 1", "Short Arabic takeaway 2", "Short Arabic takeaway 3"],
  "topThemesEn": ["Short English takeaway 1", "Short English takeaway 2", "Short English takeaway 3"]
}`;

  const parsed = await callGeminiJson(prompt, 15000);
  if (parsed && (parsed.summaryAr || parsed.summaryEn)) {
    return {
      ...metrics,
      summaryAr: String(parsed.summaryAr || "").slice(0, 500),
      summaryEn: String(parsed.summaryEn || "").slice(0, 500),
      topThemesAr: Array.isArray(parsed.topThemesAr) ? parsed.topThemesAr.slice(0, 4).map((x) => String(x).slice(0, 120)) : [],
      topThemesEn: Array.isArray(parsed.topThemesEn) ? parsed.topThemesEn.slice(0, 4).map((x) => String(x).slice(0, 120)) : [],
      updatedAt: new Date().toISOString()
    };
  }

  return {
    ...metrics,
    summaryAr: `بناءً على ${metrics.count} تقييماً موثّقاً بمتوسط ${metrics.avgRating} من 5 ونسبة دقة وصدق ${metrics.accuracyPct}%، أشاد القرّاء بوضوح التحليل والخطوات العملية القابلة للتطبيق.`,
    summaryEn: `Across ${metrics.count} verified reviews averaging ${metrics.avgRating}/5 (${metrics.accuracyPct}% reported accuracy), readers highlight the clarity of insights and practical steps they applied.`,
    topThemesAr: [],
    topThemesEn: [],
    updatedAt: new Date().toISOString()
  };
}
