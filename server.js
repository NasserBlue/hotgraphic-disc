import "dotenv/config";
import crypto from "crypto";
import path from "path";
import express from "express";
import { fileURLToPath } from "url";
import { paymentMiddlewareFromConfig } from "@x402/express";
import { HTTPFacilitatorClient } from "@x402/core/server";
import { ExactEvmScheme } from "@x402/evm/exact/server";
import { ExactSvmScheme } from "@x402/svm/exact/server";
import { getPublicQuestions } from "./disc-questions.js";
import { generateDiscReport } from "./disc-engine.js";
import { scoreDiscAssessment } from "./disc-scoring.js";
import { buildDualBarChartSvg } from "./disc-svg.js";
import { CORE_STYLES } from "./disc-data.js";
import { generateDiscMatchReport } from "./disc-match-engine.js";
import { askDiscCoach } from "./disc-agent.js";
import { generateExecutivePdfBuffer } from "./disc-pdf.js";
import { computeDiscScoreMicro, computeDiscTeamMatrixMicro } from "./disc-micro.js";
import { registerDiscMcpRoutes } from "./mcp-server.js";
import {
  addMarketingDirective,
  buildClientVoiceMarkdownBundle,
  buildDiscPromosCsv,
  buildDiscRecoveryMarkdown,
  computeExecutivePulse,
  deleteMarketingDirective,
  generateAdminExecutivePdfBuffer,
  getEffectiveLaunchMode,
  listFeedback,
  listMarketingDirectives,
  loadInitialLaunchMode,
  saveFeedback,
  setLiveLaunchMode,
  updateFeedbackStatus,
  updateMarketingDirectiveStatus
} from "./admin-ops.js";
import { getNasserSamplePdfBuffer, getNasserSampleReport, renderNasserSamplePageHtml } from "./disc-sample.js";
import { computeReviewMetrics, moderateReviewWithAI, summarizeReviewsWithAI } from "./reviews-agent.js";
import { getLastEmailStatus, isMailerConfigured, queueReportEmail, sendGiftInviteEmail, sendReportEmailNow, sendTestEmail, verifyMailerConnection } from "./mailer.js";
import {
  adminSetUserBalances,
  consumeMatchCredit,
  consumeUserCredit,
  deletePromoCode,
  deleteSeoArticle,
  deleteUserReport,
  generatePromoCodes,
  getPromoCode,
  getPublicSupabaseConfig,
  getReportByIdAdmin,
  getReviewsStore,
  getSeoAgentState,
  getSeoArticleBySlug,
  getUserBalances,
  getUserFromRequest,
  getUserReportById,
  grantUserCredits,
  hasPaymentOrder,
  isSupabaseConfigured,
  listAllReportsAdmin,
  listPromoCodes,
  listSeoArticles,
  listSupportMessages,
  listUserCreditsAdmin,
  listUserReports,
  markPromoCodeSent,
  recordPaymentOrder,
  redeemPromoCode,
  saveReviewsStore,
  saveSeoAgentState,
  saveSeoArticle,
  saveSupportMessage,
  saveUserReport,
  supabaseAdmin,
  updateSupportMessageStatus
} from "./db.js";
import { capturePayPalOrder, createPayPalOrder, getPublicPayPalConfig, isPayPalConfigured } from "./paypal.js";
import { getAnalyticsSummary, getDiscLogsCsv, resetDiscLogs, trackAgentDiscovery, trackChat, trackError, trackPayment, trackReport, trackVisit } from "./analytics.js";
import { hasAnyAiKey } from "./ai-failover.js";
import {
  generateDiscSeoArticleWithGemini,
  renderArticlesHubPage,
  renderLlmsTxt,
  renderRobotsTxt,
  renderSingleArticlePage,
  renderSitemapXml,
  renderStyleGuidePage
} from "./seo.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.join(__dirname, "public");
const PORT = Number(process.env.PORT || 4022);
const LAUNCH_MODE = (process.env.LAUNCH_MODE || "paid").toLowerCase() === "free" ? "free" : "paid";
loadInitialLaunchMode(LAUNCH_MODE).catch(() => {});
const ADMIN_KEY = (process.env.ADMIN_KEY || "").trim();

// Unified Phantom Dual-Chain x402 USDC (Base Mainnet + Solana Mainnet via PayAI Facilitator)
const BASE_NETWORK = (process.env.BASE_NETWORK || "eip155:8453").trim();
const BASE_PAY_TO = (process.env.X402_BASE_WALLET || process.env.BASE_RECIPIENT || "0x6d3ad905a8c32d766c353b906ac6ef1238fdd1fa").trim();
const SOLANA_NETWORK = (process.env.SOLANA_NETWORK || "solana:5eykt4UsFv8P8NJdTREpY1vzqKqZKvdp").trim();
const SOLANA_PAY_TO = (process.env.X402_SOLANA_WALLET || process.env.SOLANA_RECIPIENT || "74SbrmFQWXU2Z4wSNXkpHxSzfTmdFNafFPS3HeycJtAu").trim();
const X402_FACILITATOR_URL = (process.env.X402_FACILITATOR_URL || process.env.SOLANA_FACILITATOR_URL || "https://facilitator.payai.network").trim();
const DISC_PRICE = process.env.DISC_X402_PRICE || "$0.50";
const MATCH_PRICE = process.env.DISC_MATCH_X402_PRICE || "$0.50";
const CHAT_PRICE = process.env.DISC_CHAT_X402_PRICE || "$0.10";
const SCORE_MICRO_PRICE = process.env.DISC_SCORE_X402_PRICE || "$0.05";
const TEAM_MATRIX_PRICE = process.env.DISC_TEAM_MATRIX_X402_PRICE || "$0.25";
const PDF_X402_PRICE = process.env.DISC_PDF_X402_PRICE || "$0.50";

let x402Middleware = (_req, res) => res.status(503).json({ error: "x402 middleware unavailable" });
let x402Ready = false;
if (BASE_PAY_TO && SOLANA_PAY_TO) {
  try {
    const facilitator = new HTTPFacilitatorClient({ url: X402_FACILITATOR_URL });
    const accepts = (price) => [
      { scheme: "exact", price, network: BASE_NETWORK, payTo: BASE_PAY_TO },
      { scheme: "exact", price, network: SOLANA_NETWORK, payTo: SOLANA_PAY_TO }
    ];
    x402Middleware = paymentMiddlewareFromConfig(
      {
        "POST /disc-score": {
          accepts: accepts(SCORE_MICRO_PRICE),
          description: "Fast deterministic <15ms psychometric DISC scoring from 24 answers or direct scores — Adapted & Natural graphs (1-99), burnout stretch shifts, 8-Zone wheel coordinates, 12 behavioral tendencies & optional SVG ($0.05 USDC on Base or Solana)"
        },
        "POST /disc-team-matrix": {
          accepts: accepts(TEAM_MATRIX_PRICE),
          description: "Fast deterministic <25ms HR/Team DISC Balance Engine for 2-15 members — quadrant coverage, missing-quadrant blind spots, Pace vs Priority ratio, diversity score & pairwise tension matrix ($0.25 USDC on Base or Solana)"
        },
        "POST /disc-pdf": {
          accepts: accepts(PDF_X402_PRICE),
          description: "Generate a publication-grade 24-page Executive DISC A4 PDF (binary application/pdf or base64 JSON) with clickable TOC, dual graphs, 12 tendencies & printable workbook ($0.50 USDC on Base or Solana)"
        },
        "POST /disc-profile": {
          accepts: accepts(DISC_PRICE),
          description: "HotGraphic Qualified 24-Question DISC Behavioral Profile (EN/AR, Male/Female, Work/Social/Family) — Dual Adapted & Natural Graphs, 8-Zone Wheel SVG, Word Sketch, 12 Behavioral Tendencies, Stress Guide & 4-Arena Adaptability Playbook ($0.50 USDC on Base or Solana)"
        },
        "POST /disc-chat": {
          accepts: accepts(CHAT_PRICE),
          description: "Ask the Live AI DISC Career, Leadership & Communication Coach grounded in a DISC profile ($0.10 USDC on Base or Solana)"
        },
        "POST /disc-match": {
          accepts: accepts(MATCH_PRICE),
          description: "Two-Person DISC Team, Manager-Employee, Partner & Relationship Compatibility Guide — Pace & Priority Tension Matrix, Dual-Plot Wheel SVG & Positive Adaptation Playbook ($0.50 USDC on Base or Solana)"
        },
        "POST /disc-match-chat": {
          accepts: accepts(CHAT_PRICE),
          description: "Ask the Live AI Team Dynamics Coach grounded in a 2-Person DISC Match report ($0.10 USDC on Base or Solana)"
        }
      },
      [facilitator],
      [
        { network: BASE_NETWORK, server: new ExactEvmScheme() },
        { network: SOLANA_NETWORK, server: new ExactSvmScheme() }
      ],
      { appName: "HotGraphic DISC Behavioral Profile", testnet: false }
    );
    x402Ready = true;
  } catch (err) {
    console.warn("x402 init warning:", err.message);
  }
}

const app = express();
app.set("trust proxy", 1);
app.use(express.json({ limit: "6mb" }));
app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, X-PAYMENT, PAYMENT-SIGNATURE, Authorization, x-admin-key");
  res.setHeader("Access-Control-Expose-Headers", "PAYMENT-REQUIRED, X-PAYMENT-REQUIRED, PAYMENT-RESPONSE");
  if (req.method === "OPTIONS") return res.sendStatus(204);
  next();
});
app.use(express.static(PUBLIC_DIR, {
  setHeaders(res, filePath) {
    if (/\.(html|js|css)$/i.test(filePath)) {
      res.setHeader("Cache-Control", "no-cache, must-revalidate");
    } else if (/\.(ttf|woff2|png|ico|webp|svg)$/i.test(filePath)) {
      res.setHeader("Cache-Control", "public, max-age=604800");
    }
  }
}));

const FAVICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#393747"/><path d="M32 32 L12 32 A20 20 0 0 1 32 12 Z" fill="#2563EB"/><path d="M32 32 L32 12 A20 20 0 0 1 52 32 Z" fill="#DC2626"/><path d="M32 32 L52 32 A20 20 0 0 1 32 52 Z" fill="#CA8A04"/><path d="M32 32 L32 52 A20 20 0 0 1 12 32 Z" fill="#16A34A"/><circle cx="32" cy="32" r="9" fill="#393747"/><circle cx="32" cy="32" r="3.6" fill="#F26F24"/></svg>`;
app.get(["/favicon.ico", "/favicon.svg"], (_req, res) => {
  res.setHeader("Content-Type", "image/svg+xml");
  res.setHeader("Cache-Control", "public, max-age=86400");
  res.send(FAVICON_SVG);
});

function getBaseUrl(req) {
  const proto = req.headers["x-forwarded-proto"]?.toString().split(",")[0].trim() || req.protocol || "https";
  return `${proto}://${req.get("host")}`;
}

function getClientIp(req) {
  return String(req?.headers?.["x-forwarded-for"] || req?.ip || req?.socket?.remoteAddress || "unknown").split(",")[0].trim();
}

function safeCompareKey(a, b) {
  if (!a || !b) return false;
  const hA = crypto.createHash("sha256").update(String(a)).digest();
  const hB = crypto.createHash("sha256").update(String(b)).digest();
  return crypto.timingSafeEqual(hA, hB);
}

const adminFailMap = new Map();
const supportRateMap = new Map();
const capturingOrders = new Set();

function checkRateLimit(map, ip, maxCount, windowMs) {
  const now = Date.now();
  if (map.size > 1000) {
    for (const [k, v] of map.entries()) {
      if (now > v.resetAt) map.delete(k);
    }
  }
  const entry = map.get(ip);
  if (!entry || now > entry.resetAt) {
    map.set(ip, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: maxCount - 1 };
  }
  entry.count += 1;
  return { allowed: entry.count <= maxCount, remaining: Math.max(0, maxCount - entry.count) };
}

function requireAdmin(req, res, next) {
  if (!ADMIN_KEY) {
    return res.status(503).json({ error: "Admin dashboard disabled — ADMIN_KEY is not configured on the server." });
  }
  const ip = getClientIp(req);
  const now = Date.now();
  const failEntry = adminFailMap.get(ip);
  if (failEntry && now < failEntry.resetAt && failEntry.count >= 12) {
    return res.status(429).json({ error: "Too many failed admin attempts. Please wait 15 minutes." });
  }
  const key = String(req.headers["x-admin-key"] || "").trim();
  if (!safeCompareKey(key, ADMIN_KEY)) {
    checkRateLimit(adminFailMap, ip, 12, 15 * 60 * 1000);
    return res.status(401).json({ error: "Unauthorized — invalid ADMIN_KEY" });
  }
  adminFailMap.delete(ip);
  next();
}

const chatSessions = new Map();

// Public Config & 24 Questions API
app.get("/health", (_req, res) => {
  res.json({ ok: true, service: "hotgraphic-disc", launchMode: getEffectiveLaunchMode(LAUNCH_MODE), x402Ready, cloudDb: isSupabaseConfigured, paypalEnabled: isPayPalConfigured(), mailerEnabled: isMailerConfigured() });
});

app.get("/api/config", (_req, res) => {
  res.json({
    launchMode: getEffectiveLaunchMode(LAUNCH_MODE),
    supabase: getPublicSupabaseConfig(),
    paypal: getPublicPayPalConfig(),
    x402Ready
  });
});

app.get("/api/disc/questions", (req, res) => {
  const lang = req.query.lang === "en" ? "en" : "ar";
  res.json({ count: 24, language: lang, questions: getPublicQuestions(lang) });
});

app.post("/api/track", async (req, res) => {
  const user = await getUserFromRequest(req);
  trackVisit(req, req.body?.referrer || "", user);
  res.json({ ok: true });
});

// User Wallet & Saved Reports
app.get("/api/credits", async (req, res) => {
  const user = await getUserFromRequest(req);
  if (!user) return res.status(401).json({ error: "Sign in with Google first." });
  const bal = await getUserBalances(user);
  res.json({ user: user.email, ...bal });
});

app.get("/api/reports", async (req, res) => {
  const user = await getUserFromRequest(req);
  if (!user) return res.status(401).json({ error: "Sign in required." });
  const reports = await listUserReports(user.id);
  res.json({ user: user.email, reports });
});

app.get("/api/reports/:id", async (req, res) => {
  const user = await getUserFromRequest(req);
  if (!user) return res.status(401).json({ error: "Unauthorized" });
  const row = await getUserReportById(user.id, req.params.id);
  if (!row) return res.status(404).json({ error: "Report not found." });
  res.json({ id: row.id, createdAt: row.created_at, report: row.report_json });
});

app.delete("/api/reports/:id", async (req, res) => {
  const user = await getUserFromRequest(req);
  if (!user) return res.status(401).json({ error: "Unauthorized" });
  res.json({ deleted: await deleteUserReport(user.id, req.params.id) });
});

// Redeem Single-Use Gift / Promo Code
app.post("/api/promo/redeem", async (req, res) => {
  try {
    const user = await getUserFromRequest(req);
    if (!user) return res.status(401).json({ error: "Please sign in with Google first to redeem your gift code." });
    const out = await redeemPromoCode({ user, code: req.body?.code });
    res.json(out);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PayPal Universal Point Packs
app.post("/api/paypal/create-order", async (req, res) => {
  try {
    const user = await getUserFromRequest(req);
    if (!user) return res.status(401).json({ error: "Please sign in with Google before topping up points." });
    if (!isPayPalConfigured()) return res.status(503).json({ error: "PayPal is not configured yet." });
    const order = await createPayPalOrder({ packId: req.body?.packId || "pack_1", userId: user.id });
    res.json({ id: order.id, pack: order.pack });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.post("/api/paypal/capture-order", async (req, res) => {
  const orderId = String(req.body?.orderId || "").trim();
  let lockAcquired = false;
  try {
    const user = await getUserFromRequest(req);
    if (!user) return res.status(401).json({ error: "Sign in required." });
    if (!orderId) return res.status(400).json({ error: "Missing PayPal orderId." });
    if (capturingOrders.has(orderId) || (await hasPaymentOrder(orderId))) {
      return res.status(409).json({ error: "This PayPal order was already credited to your account." });
    }
    capturingOrders.add(orderId);
    lockAcquired = true;
    const cap = await capturePayPalOrder(orderId);
    if (cap.ownerUserId && cap.ownerUserId !== user.id) {
      return res.status(403).json({ error: "Order does not belong to the signed-in user." });
    }
    const isNew = await recordPaymentOrder({ orderId: cap.orderId, user, packId: cap.packId, amountUsd: cap.amountUsd, creditsGranted: cap.creditsGranted });
    if (!isNew) {
      return res.status(409).json({ error: "This PayPal order was already credited." });
    }
    const bal = await grantUserCredits(user, cap.creditsGranted);
    trackPayment({ provider: "paypal", revenueUsd: cap.amountUsd, credits: cap.creditsGranted, user });
    res.json({ ok: true, ...cap, ...bal });
  } catch (err) {
    trackError({ category: "paypal_fail", route: "/api/paypal/capture-order", message: err.message });
    res.status(400).json({ error: err.message });
  } finally {
    if (lockAcquired) capturingOrders.delete(orderId);
  }
});

// Free $0-LLM-Cost Core Style & Burnout Stretch Snapshot (Cures Cold Paywall Cliff)
app.post("/api/disc/preview", (req, res) => {
  try {
    const body = req.body || {};
    const lang = body.language === "en" ? "en" : "ar";
    const ar = lang !== "en";
    const fullName = String(body.full_name || "").trim() || (ar ? "زائر" : "Guest");
    const focus = ["work", "social", "family"].includes(body.focus) ? body.focus : "work";
    const scoring = scoreDiscAssessment({ answers: body.answers, directScores: body.directScores, focus });
    const dualBarSvg = buildDualBarChartSvg(scoring, lang);
    const natKey = scoring.naturalPattern?.[0] || "C";
    const adpKey = scoring.adaptedPattern?.[0] || natKey;
    const natMeta = CORE_STYLES[natKey]?.[ar ? "ar" : "en"] || CORE_STYLES.C[ar ? "ar" : "en"];
    const adpMeta = CORE_STYLES[adpKey]?.[ar ? "ar" : "en"] || natMeta;
    const shifts = scoring.significantShifts || [];
    const burnoutNote = shifts.length
      ? (ar
          ? `تم رصد فجوة تكيّف واضحة في بيئة العمل (${shifts.map((s) => `${s.trait}: من ${s.natural} فطرياً إلى ${s.adapted} متكيّفاً`).join(" · ")}). هذا التمدد السلوكي يفسر سبب الإرهاق الخفي عندما تطول ساعات الضغط.`
          : `Notable adaptation stretch detected (${shifts.map((s) => `${s.trait}: ${s.natural} natural → ${s.adapted} adapted`).join(" · ")}). This explains hidden energy drain under prolonged pressure.`)
      : (ar
          ? `نمطك المتكيّف (${scoring.adaptedPattern}) منسجم بدرجة مريحة مع نمطك الفطري (${scoring.naturalPattern}) — مما يمنحك استقراراً ممتازاً في الطاقة اليومية.`
          : `Your Adapted style (${scoring.adaptedPattern}) aligns comfortably with your Natural style (${scoring.naturalPattern}) — supporting steady daily energy.`);

    res.json({
      ok: true,
      preview: {
        fullName,
        language: lang,
        focus,
        combinedCode: scoring.combinedCode,
        adaptedPattern: scoring.adaptedPattern,
        naturalPattern: scoring.naturalPattern,
        archetype: ar ? scoring.archetype.ar : scoring.archetype.en,
        adapted: scoring.adapted,
        natural: scoring.natural,
        significantShifts: shifts,
        burnoutNote,
        coreStrength: natMeta.strength,
        workFocus: adpMeta.focus,
        pacePriority: `${natMeta.pace} · ${natMeta.priority}`,
        topDescriptors: (natMeta.descriptors || []).slice(0, 5),
        dualBarSvg
      }
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Generate Individual DISC Report (Zero-Charge Protection!)
app.post("/api/disc/generate", async (req, res) => {
  try {
    const user = await getUserFromRequest(req);
    const isFreeLaunch = getEffectiveLaunchMode(LAUNCH_MODE) === "free";

    if (!isFreeLaunch) {
      if (!user) return res.status(401).json({ error: "Please sign in with Google to generate your Executive DISC report." });
      const bal = await getUserBalances(user);
      if (!bal.hasUnlimited && bal.credits <= 0) {
        return res.status(402).json({ error: "No points remaining. Top up a Universal Point Pack to continue.", ...bal });
      }
    }

    const report = await generateDiscReport(req.body || {});
    if (!report.aiLive && hasAnyAiKey()) {
      trackError({ category: "ai_503", route: "/api/disc/generate", message: "All AI providers failed for DISC report (zero points charged)", user });
      const ar = String(req.body?.language || "ar") !== "en";
      return res.status(503).json({
        retryable: true,
        error: ar ? "خادم الذكاء الاصطناعي مزدحم للحظات — لم يُخصم من رصيدك أي شيء! اضغط إعادة المحاولة." : "AI Coach is momentarily busy — zero points charged! Please click Retry."
      });
    }

    let bal = null;
    if (!isFreeLaunch && user) {
      const spent = await consumeUserCredit(user);
      if (!spent.ok) return res.status(402).json({ error: "No points remaining.", ...spent });
      bal = spent;
    }

    const saved = user ? await saveUserReport(user, report) : null;
    const emailQueued = user?.email ? queueReportEmail({ to: user.email, report }) : false;
    trackReport({ mode: isFreeLaunch ? "free" : "credit", styleCode: report.scoring.combinedCode, language: report.person.language, user });

    const chatToken = `DSC-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
    chatSessions.set(chatToken, { remaining: 10 });
    res.json({
      ok: true,
      savedId: saved?.id || null,
      emailQueued,
      emailedTo: emailQueued ? user.email : null,
      chatToken,
      chatCredits: 10,
      remainingCredits: bal?.credits ?? null,
      remainingMatchCredits: bal?.matchCredits ?? null,
      report
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Generate 2-Person Team/Partner DISC Match (100% FREE for all users — saves & emails PDF if signed in!)
app.post("/api/disc/match", async (req, res) => {
  try {
    const user = await getUserFromRequest(req);
    const report = await generateDiscMatchReport(req.body || {});
    if (!report.aiLive && hasAnyAiKey()) {
      trackError({ category: "ai_503", route: "/api/disc/match", message: "All AI providers failed for DISC match", user });
      const ar = String(req.body?.language || "ar") !== "en";
      return res.status(503).json({
        retryable: true,
        error: ar ? "خادم الذكاء الاصطناعي مزدحم للحظات — اضغط إعادة المحاولة." : "AI Coach is momentarily busy — please click Retry."
      });
    }

    const saved = user ? await saveUserReport(user, report) : null;
    const emailQueued = user?.email ? queueReportEmail({ to: user.email, report }) : false;
    trackReport({ mode: "disc-match-free", styleCode: `${report.personA.pattern}+${report.personB.pattern}`, language: report.language, user });

    const chatToken = `DMT-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
    chatSessions.set(chatToken, { remaining: 10 });
    res.json({
      ok: true,
      savedId: saved?.id || null,
      emailQueued,
      emailedTo: emailQueued ? user.email : null,
      chatToken,
      chatCredits: 10,
      remainingCredits: null,
      remainingMatchCredits: null,
      report
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Live AI Work & Team Coach Chat
app.post("/api/disc/chat", async (req, res) => {
  try {
    const user = await getUserFromRequest(req);
    const { chatToken, report, question, history } = req.body || {};
    const sess = chatSessions.get(String(chatToken || "").trim());
    if (sess) {
      if (sess.remaining <= 0) return res.status(402).json({ error: "All 10 included AI Coach questions have been used for this session." });
      const reply = await askDiscCoach({ report, question, history });
      if (reply.aiLive) {
        sess.remaining -= 1;
      } else {
        trackError({ category: "ai_fallback", route: "/api/disc/chat", message: reply.error || "DISC coach returned offline fallback (zero chat credit deducted)", user });
      }
      trackChat({ mode: "web", language: report?.person?.language || report?.language || "ar", user });
      return res.json({ ...reply, remainingCredits: sess.remaining });
    }
    if (!user && getEffectiveLaunchMode(LAUNCH_MODE) !== "free") return res.status(401).json({ error: "Sign in to chat with the AI Coach." });
    const reply = await askDiscCoach({ report, question, history });
    if (!reply.aiLive) {
      trackError({ category: "ai_fallback", route: "/api/disc/chat", message: reply.error || "DISC coach returned offline fallback", user });
    }
    trackChat({ mode: "web", language: report?.person?.language || report?.language || "ar", user });
    res.json({ ...reply, remainingCredits: 9 });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Export Ready-Made Executive A4 PDF (No browser print dialog, real clickable TOC + exact page numbers!)
app.post("/api/disc/pdf", async (req, res) => {
  try {
    const report = req.body?.report || req.body;
    if (!report || (!report.scoring && report.reportType !== "disc-match")) {
      return res.status(400).json({ error: "Invalid report data for PDF generation." });
    }
    const { buffer, pages } = await generateExecutivePdfBuffer(report);
    const rawName =
      report.reportType === "disc-match"
        ? `HotGraphic-DISC-Match-${report.personA?.pattern || "A"}-${report.personB?.pattern || "B"}.pdf`
        : `HotGraphic-DISC-${String(report.scoring?.combinedCode || "Profile").replace(/[^a-zA-Z0-9_-]/g, "-")}.pdf`;
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="${rawName}"`);
    res.setHeader("X-PDF-Pages", String(pages || 0));
    res.send(buffer);
  } catch (err) {
    console.error("PDF generation error:", err);
    trackError({ category: "pdf_fail", route: "/api/disc/pdf", message: err.message });
    res.status(500).json({ error: "PDF generation failed: " + err.message });
  }
});

// Support Inbox
app.post("/api/support", async (req, res) => {
  try {
    const ip = getClientIp(req);
    if (!checkRateLimit(supportRateMap, ip, 10, 15 * 60 * 1000).allowed) {
      return res.status(429).json({ error: "Too many support requests. Please wait a few minutes and try again." });
    }
    const { category, name, email, message } = req.body || {};
    if (!String(message || "").trim()) return res.status(400).json({ error: "Please write your message." });
    const saved = await saveSupportMessage({ category, name, email, message });
    res.json({ ok: true, id: saved.record?.id });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Verified Reader Reviews & AI Review Agent (Public Read + Verified Submit + Admin Moderation)
app.get("/api/reviews", async (_req, res) => {
  try {
    const store = await getReviewsStore();
    const approved = (store.reviews || []).filter((r) => r.status === "approved");
    approved.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    const metrics = computeReviewMetrics(approved);
    res.json({
      summary: { ...store.summary, ...metrics },
      reviews: approved.slice(0, 40).map((r) => ({
        id: r.id,
        displayName: r.displayName,
        styleBadge: r.styleBadge,
        reportType: r.reportType,
        rating: r.rating,
        accuracyRating: r.accuracyRating,
        accuratePoint: r.accuratePoint,
        attentionPoint: r.attentionPoint,
        actionTaken: r.actionTaken,
        featured: Boolean(r.featured),
        verified: Boolean(r.verified),
        createdAt: r.createdAt
      }))
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/reviews", async (req, res) => {
  try {
    const user = await getUserFromRequest(req);
    const body = req.body || {};
    const rating = Math.max(1, Math.min(5, Math.round(Number(body.rating) || 0)));
    const accuracyRating = Math.max(1, Math.min(5, Math.round(Number(body.accuracyRating) || rating)));
    if (!rating) return res.status(400).json({ error: "Please select a 1–5 star rating." });

    const displayName = String(body.displayName || "").trim().slice(0, 60) || (body.language === "en" ? "Verified Reader" : "قارئ موثّق");
    const accuratePoint = String(body.accuratePoint || "").trim().slice(0, 700);
    const attentionPoint = String(body.attentionPoint || "").trim().slice(0, 700);
    const actionTaken = String(body.actionTaken || "").trim().slice(0, 700);
    const styleBadge = String(body.styleBadge || "DISC").trim().slice(0, 32);
    const reportType = body.reportType === "match" ? "match" : "disc";
    const chatToken = String(body.chatToken || "").trim();
    const isVerified = Boolean(user?.id || (chatToken && chatSessions.has(chatToken)));

    if (!isVerified) {
      return res.status(401).json({ error: "Only verified readers who generated a report can submit a review." });
    }

    const mod = await moderateReviewWithAI({
      rating,
      accuracyRating,
      accuratePoint,
      attentionPoint,
      actionTaken,
      displayName,
      productName: "HotGraphic DISC"
    });

    const store = await getReviewsStore();
    const entry = {
      id: `rev-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      displayName,
      userEmail: user?.email || "",
      styleBadge,
      reportType,
      rating,
      accuracyRating,
      accuratePoint,
      attentionPoint,
      actionTaken,
      verified: true,
      featured: false,
      status: mod.status, // "approved" immediately if clean; "flagged" only if spam/abuse
      flagReason: mod.flagReason || "",
      createdAt: new Date().toISOString()
    };
    store.reviews = [entry, ...(store.reviews || [])].slice(0, 300);

    if (entry.status === "approved") {
      const approved = store.reviews.filter((r) => r.status === "approved");
      store.summary = await summarizeReviewsWithAI(approved, "HotGraphic DISC");
    }
    await saveReviewsStore(store);

    res.json({
      ok: true,
      status: entry.status,
      review: { id: entry.id, status: entry.status },
      message:
        entry.status === "approved"
          ? "Thank you! Your verified review has been published live."
          : "Thank you! Your review has been sent for quick admin moderation."
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Real Full Sample Report Preview (Nasser Al-Jubaili — C/Sc) + Downloadable Sample PDF
app.get("/sample", async (req, res) => {
  try {
    const lang = req.query.lang === "en" ? "en" : "ar";
    const [report, store] = await Promise.all([getNasserSampleReport(lang), getReviewsStore()]);
    const approved = (store.reviews || []).filter((r) => r.status === "approved");
    const summary = { ...store.summary, ...computeReviewMetrics(approved) };
    res.type("html").send(renderNasserSamplePageHtml(report, lang, { summary }));
  } catch (err) {
    res.status(500).send("Could not load sample report: " + err.message);
  }
});

app.get("/api/disc/sample-pdf", async (req, res) => {
  try {
    const lang = req.query.lang === "en" ? "en" : "ar";
    const { buffer, pages } = await getNasserSamplePdfBuffer(lang);
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="HotGraphic-DISC-Sample-Nasser-Al-Jubaili-${lang.toUpperCase()}.pdf"`);
    res.setHeader("X-PDF-Pages", String(pages || 0));
    res.send(buffer);
  } catch (err) {
    trackError({ category: "pdf_fail", route: "/api/disc/sample-pdf", message: err.message });
    res.status(500).json({ error: "Sample PDF failed: " + err.message });
  }
});

// Paid AI-Agent Dual-Chain x402 Routes (Base Mainnet + Solana Mainnet USDC — logs unpaid 402 discovery challenges)
app.use("/paid", (req, res, next) => {
  res.on("finish", () => {
    if (res.statusCode === 402) {
      trackAgentDiscovery(req, { endpoint: `/paid${req.path}`, status: 402 });
    }
  });
  next();
}, x402Middleware);
app.post("/paid/disc-score", (req, res) => {
  try {
    const result = computeDiscScoreMicro(req.body || {});
    trackReport({ mode: "x402-score", styleCode: result.combinedCode, language: result.subject.language, revenueUsd: 0.05 });
    res.json({ mode: "paid-x402", paidTo: { base: BASE_PAY_TO, solana: SOLANA_PAY_TO }, price: SCORE_MICRO_PRICE, ...result });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});
app.post("/paid/disc-team-matrix", (req, res) => {
  try {
    const result = computeDiscTeamMatrixMicro(req.body || {});
    trackReport({ mode: "x402-team-matrix", styleCode: `${result.memberCount}M-${result.dominantQuadrant}`, language: req.body?.language === "ar" ? "ar" : "en", revenueUsd: 0.25 });
    res.json({ mode: "paid-x402", paidTo: { base: BASE_PAY_TO, solana: SOLANA_PAY_TO }, price: TEAM_MATRIX_PRICE, ...result });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});
app.post("/paid/disc-pdf", async (req, res) => {
  try {
    const body = req.body || {};
    const report = await generateDiscReport(body);
    const { buffer, pages } = await generateExecutivePdfBuffer(report);
    const safeName = String(report.person?.full_name || "Executive").replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 28) || "Executive";
    const filename = `HotGraphic-DISC-${safeName}.pdf`;
    trackReport({ mode: "x402-pdf", styleCode: report.scoring?.combinedCode || "", language: report.person?.language || "en", revenueUsd: 0.5 });
    if (String(body.return_format || "").toLowerCase() === "base64") {
      return res.json({
        ok: true,
        mode: "paid-x402",
        paidTo: { base: BASE_PAY_TO, solana: SOLANA_PAY_TO },
        price: PDF_X402_PRICE,
        filename,
        pages,
        combinedCode: report.scoring?.combinedCode || "",
        pdfBase64: buffer.toString("base64")
      });
    }
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
    res.setHeader("X-PDF-Pages", String(pages || 0));
    res.send(buffer);
  } catch (err) {
    trackError({ category: "pdf_fail", route: "/paid/disc-pdf", message: err.message });
    res.status(400).json({ error: err.message });
  }
});
app.post("/paid/disc-profile", async (req, res) => {
  try {
    const report = await generateDiscReport(req.body || {});
    trackReport({ mode: "x402", styleCode: report.scoring.combinedCode, language: report.person.language, revenueUsd: 0.5 });
    res.json(report);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});
app.post("/paid/disc-chat", async (req, res) => {
  try {
    const reply = await askDiscCoach(req.body || {});
    trackChat({ mode: "x402", revenueUsd: 0.1 });
    res.json(reply);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});
app.post("/paid/disc-match", async (req, res) => {
  try {
    const report = await generateDiscMatchReport(req.body || {});
    trackReport({ mode: "x402-match", styleCode: `${report.personA.pattern}+${report.personB.pattern}`, language: report.language, revenueUsd: 0.5 });
    res.json(report);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});
app.post("/paid/disc-match-chat", async (req, res) => {
  try {
    const reply = await askDiscCoach(req.body || {});
    trackChat({ mode: "x402-match", revenueUsd: 0.1 });
    res.json(reply);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Admin Dashboard & APIs (Analytics, VIP, 7-Day Trial, Points, Support, SEO + 1-Click Upgrade)
app.get(["/start", "/landing"], (_req, res) => {
  res.setHeader("Cache-Control", "no-cache, must-revalidate");
  res.sendFile(path.join(PUBLIC_DIR, "landing.html"));
});
app.get("/admin", (_req, res) => {
  res.setHeader("Cache-Control", "no-cache, must-revalidate");
  res.sendFile(path.join(PUBLIC_DIR, "admin.html"));
});
app.get("/api/admin/stats", requireAdmin, async (req, res) => {
  const range = String(req.query.range || "7d");
  const from = String(req.query.from || "");
  const to = String(req.query.to || "");
  const summary = await getAnalyticsSummary({ range, from, to });
  const liveMode = getEffectiveLaunchMode(LAUNCH_MODE);
  const pulse = computeExecutivePulse(summary);
  res.json({ launchMode: liveMode, mailerEnabled: isMailerConfigured(), pulse, ...summary });
});

app.get("/api/admin/settings", requireAdmin, async (_req, res) => {
  res.json({
    launchMode: getEffectiveLaunchMode(LAUNCH_MODE),
    mailerEnabled: isMailerConfigured(),
    lastEmailStatus: getLastEmailStatus(),
    aiLive: hasAnyAiKey(),
    supabase: isSupabaseConfigured,
    paypal: isPayPalConfigured(),
    x402Ready
  });
});

app.post("/api/admin/settings/launch-mode", requireAdmin, async (req, res) => {
  try {
    const mode = await setLiveLaunchMode(req.body?.mode);
    res.json({ ok: true, launchMode: mode });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.get("/api/admin/reports/:id/recovery.md", requireAdmin, async (req, res) => {
  const row = await getReportByIdAdmin(req.params.id);
  if (!row) return res.status(404).send("Saved report not found.");
  const md = buildDiscRecoveryMarkdown(row);
  const slug = String(row.person_name || row.id || "report").replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 28) || "report";
  res.setHeader("Content-Type", "text/markdown; charset=utf-8");
  res.setHeader("Content-Disposition", `attachment; filename="HotGraphic-DISC-Recovery-${slug}.md"`);
  res.send(md);
});

app.get("/api/admin/reports/:id/pdf", requireAdmin, async (req, res) => {
  try {
    const row = await getReportByIdAdmin(req.params.id);
    if (!row || !row.report_json) return res.status(404).json({ error: "Saved report not found." });
    const { buffer, pages } = await generateExecutivePdfBuffer(row.report_json);
    const slug = String(row.person_name || row.style_code || row.id || "Report").replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 28) || "Report";
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="HotGraphic-DISC-${slug}.pdf"`);
    res.setHeader("X-PDF-Pages", String(pages || 0));
    res.setHeader("Cache-Control", "no-store");
    res.send(buffer);
  } catch (err) {
    console.error("Admin DISC report PDF failed:", err);
    res.status(500).json({ error: "Report PDF generation failed." });
  }
});

app.get("/api/admin/logs.csv", requireAdmin, async (req, res) => {
  const csv = await getDiscLogsCsv({
    range: req.query.range || "all",
    from: req.query.from || "",
    to: req.query.to || ""
  });
  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader("Content-Disposition", `attachment; filename="hotgraphic_disc_logs_${new Date().toISOString().slice(0, 10)}.csv"`);
  res.send(csv);
});

app.post("/api/admin/reset-logs", requireAdmin, async (_req, res) => {
  res.json(await resetDiscLogs());
});

app.get("/api/admin/promos.csv", requireAdmin, async (req, res) => {
  const codes = await listPromoCodes();
  const csv = buildDiscPromosCsv(codes, getBaseUrl(req));
  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader("Content-Disposition", `attachment; filename="HotGraphic-DISC-Gift-Codes-${new Date().toISOString().slice(0, 10)}.csv"`);
  res.send(csv);
});

// Pillar 3: Marketing Steering Queue
app.get("/api/admin/directives", requireAdmin, async (_req, res) => {
  res.json({ directives: await listMarketingDirectives(80) });
});
app.post("/api/admin/directives", requireAdmin, async (req, res) => {
  try {
    const item = await addMarketingDirective(req.body || {});
    res.json({ ok: true, directive: item });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});
app.patch("/api/admin/directives/:id", requireAdmin, async (req, res) => {
  res.json({ ok: await updateMarketingDirectiveStatus(req.params.id, req.body?.status || "done") });
});
app.delete("/api/admin/directives/:id", requireAdmin, async (req, res) => {
  res.json({ deleted: await deleteMarketingDirective(req.params.id) });
});

// Pillar 4: Dual-Client Voice (Human + AI Agent Feedback) & .md Export Bundle
app.post("/api/feedback", async (req, res) => {
  try {
    const ip = getClientIp(req);
    if (!checkRateLimit(supportRateMap, ip, 12, 15 * 60 * 1000).allowed) {
      return res.status(429).json({ error: "Too many feedback submissions. Please wait a few minutes." });
    }
    const user = await getUserFromRequest(req);
    const body = req.body || {};
    const saved = await saveFeedback({
      clientType: "human",
      category: body.category || "friction",
      severity: body.severity || "normal",
      route: body.route || "/",
      userEmail: user?.email || body.email || "",
      message: body.message || "",
      meta: body.meta || {}
    });
    res.json({ ok: true, id: saved.item.id });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.post("/api/agent-feedback", async (req, res) => {
  try {
    const ip = getClientIp(req);
    if (!checkRateLimit(supportRateMap, ip, 20, 15 * 60 * 1000).allowed) {
      return res.status(429).json({ error: "Rate limit exceeded." });
    }
    const body = req.body || {};
    const saved = await saveFeedback({
      clientType: "ai_agent",
      category: body.category || "api_friction",
      severity: body.severity || "normal",
      route: body.endpoint || body.route || "/mcp",
      agentName: body.agent_name || body.agentName || req.headers["user-agent"] || "External AI Agent",
      message: body.message || "",
      meta: body.meta || {}
    });
    res.json({ ok: true, id: saved.item.id, received: true });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.get("/api/admin/feedback", requireAdmin, async (_req, res) => {
  res.json({ items: await listFeedback(120) });
});
app.patch("/api/admin/feedback/:id", requireAdmin, async (req, res) => {
  res.json({ ok: await updateFeedbackStatus(req.params.id, req.body?.status || "resolved") });
});

app.get("/api/admin/client-voice.md", requireAdmin, async (_req, res) => {
  const [feedback, support, rev, stats] = await Promise.all([
    listFeedback(120),
    listSupportMessages(80),
    getReviewsStore(),
    getAnalyticsSummary({ range: "7d" })
  ]);
  const md = buildClientVoiceMarkdownBundle({
    feedback,
    support: support || [],
    reviews: rev.reviews || [],
    alerts24h: stats.alerts24h
  });
  res.setHeader("Content-Type", "text/markdown; charset=utf-8");
  res.setHeader("Content-Disposition", `attachment; filename="HotGraphic-DISC-Client-Voice-${new Date().toISOString().slice(0, 10)}.md"`);
  res.send(md);
});

app.get("/api/admin/report.pdf", requireAdmin, async (req, res) => {
  try {
    const range = String(req.query.range || "7d");
    const [stats, fb, sup, dirs, arts, promos] = await Promise.all([
      getAnalyticsSummary({ range }),
      listFeedback(100),
      listSupportMessages(80),
      listMarketingDirectives(80),
      listSeoArticles(100),
      listPromoCodes()
    ]);
    const pulse = computeExecutivePulse(stats);
    const used = (promos || []).filter((c) => c.used).length;
    const buf = await generateAdminExecutivePdfBuffer({
      stats,
      pulse,
      launchMode: getEffectiveLaunchMode(LAUNCH_MODE),
      mailerOk: isMailerConfigured(),
      feedbackCount: fb.filter((x) => x.status === "open").length,
      supportOpen: (sup || []).filter((x) => x.status !== "resolved").length,
      directivesCount: dirs.filter((x) => x.status === "queued").length,
      articlesCount: (arts || []).length,
      promosSummary: { total: (promos || []).length, used, available: (promos || []).length - used }
    });
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="HotGraphic-DISC-Owner-Brief-${new Date().toISOString().slice(0, 10)}.pdf"`);
    res.send(buf);
  } catch (err) {
    res.status(500).json({ error: "Owner PDF failed: " + err.message });
  }
});
app.get("/api/admin/reports", requireAdmin, async (req, res) => {
  const limit = Math.max(10, Math.min(300, Number(req.query.limit) || 150));
  const out = await listAllReportsAdmin(limit);
  res.json(out);
});
app.post("/api/admin/reports/:id/send", requireAdmin, async (req, res) => {
  try {
    const row = await getReportByIdAdmin(req.params.id);
    if (!row || !row.report_json) return res.status(404).json({ error: "Saved report not found." });
    const targetEmail = String(req.body?.email || row.user_email || "").trim();
    if (!targetEmail || !targetEmail.includes("@")) {
      return res.status(400).json({ error: "Please enter a valid recipient email address." });
    }
    const result = await sendReportEmailNow({ to: targetEmail, report: row.report_json });
    res.json(result);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});
app.get("/api/admin/diag", requireAdmin, async (_req, res) => {
  const srk = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || "";
  let keyRole = srk.startsWith("sb_secret_") ? "sb_secret" : "unknown";
  if (srk.split(".").length === 3) {
    try { keyRole = JSON.parse(Buffer.from(srk.split(".")[1], "base64url").toString()).role || "jwt"; } catch {}
  }
  let dbCheck = { configured: Boolean(supabaseAdmin), keyRole };
  if (supabaseAdmin) {
    const sel = await supabaseAdmin.from("disc_user_credits").select("user_id").limit(1);
    const ins = await supabaseAdmin.from("disc_usage_logs").insert({ event_type: "diag", mode: "diag" }).select("id").single();
    if (ins.data?.id) await supabaseAdmin.from("disc_usage_logs").delete().eq("id", ins.data.id);
    dbCheck.selectError = sel.error?.message || null;
    dbCheck.insertError = ins.error?.message || null;
    dbCheck.insertOk = !ins.error;
  }
  const mailCheck = await verifyMailerConnection();
  res.json({ dbCheck, mailCheck, lastEmailStatus: getLastEmailStatus(), freeSignupCredits: process.env.FREE_SIGNUP_CREDITS, freeMatchCredits: process.env.FREE_MATCH_CREDITS });
});
app.post("/api/admin/test-email", requireAdmin, async (req, res) => {
  try {
    const out = await sendTestEmail(req.body?.to || "nasserj.6@gmail.com");
    res.json(out);
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});
app.get("/api/admin/users", requireAdmin, async (_req, res) => res.json({ users: await listUserCreditsAdmin(150) }));
app.post("/api/admin/users/update", requireAdmin, async (req, res) => {
  try {
    const row = await adminSetUserBalances(req.body || {});
    res.json({ ok: true, user: row });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});
app.get("/api/admin/support", requireAdmin, async (_req, res) => res.json({ messages: await listSupportMessages(100) }));
app.get("/api/admin/reviews", requireAdmin, async (_req, res) => {
  const store = await getReviewsStore();
  res.json(store);
});
app.post("/api/admin/reviews/:id", requireAdmin, async (req, res) => {
  try {
    const id = String(req.params.id || "");
    const { status, featured, action } = req.body || {};
    const store = await getReviewsStore();
    if (action === "delete") {
      store.reviews = (store.reviews || []).filter((r) => r.id !== id);
    } else {
      const item = (store.reviews || []).find((r) => r.id === id);
      if (!item) return res.status(404).json({ error: "Review not found." });
      if (["approved", "flagged", "hidden"].includes(status)) item.status = status;
      if (typeof featured === "boolean") item.featured = featured;
    }
    const approved = (store.reviews || []).filter((r) => r.status === "approved");
    store.summary = await summarizeReviewsWithAI(approved, "HotGraphic DISC");
    await saveReviewsStore(store);
    res.json({ ok: true, summary: store.summary });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});
app.get("/api/admin/promos", requireAdmin, async (_req, res) => res.json({ codes: await listPromoCodes() }));
app.post("/api/admin/promos/generate", requireAdmin, async (req, res) => {
  try {
    const created = await generatePromoCodes(req.body || {});
    res.json({ ok: true, count: created.length, created });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});
app.post("/api/admin/promos/send", requireAdmin, async (req, res) => {
  try {
    const { code, email, recipientName = "" } = req.body || {};
    const cleanEmail = String(email || "").trim();
    if (!cleanEmail || !cleanEmail.includes("@")) {
      return res.status(400).json({ error: "Please enter a valid email address." });
    }
    const item = await getPromoCode(code);
    if (!item) return res.status(404).json({ error: "Gift code not found." });
    if (item.used) return res.status(400).json({ error: `Code ${item.code} was already redeemed by ${item.usedByEmail || "a user"}.` });

    const sent = await sendGiftInviteEmail({
      to: cleanEmail,
      code: item.code,
      credits: item.credits || 1,
      recipientName,
      baseUrl: getBaseUrl(req)
    });
    const updated = await markPromoCodeSent({ code: item.code, sentTo: cleanEmail, recipientName });
    res.json({ ok: true, code: item.code, sentTo: cleanEmail, link: sent.link, promo: updated });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});
app.delete("/api/admin/promos/:code", requireAdmin, async (req, res) => {
  res.json({ deleted: await deletePromoCode(req.params.code) });
});
app.post("/api/admin/support/:id/status", requireAdmin, async (req, res) => {
  res.json({ ok: await updateSupportMessageStatus(req.params.id, req.body?.status || "resolved") });
});
app.get("/api/admin/seo/articles", requireAdmin, async (_req, res) => res.json({ articles: await listSeoArticles(100) }));
app.post("/api/admin/seo/generate", requireAdmin, async (req, res) => {
  try {
    const { topic, language = "ar", keywords = "" } = req.body || {};
    if (!topic) return res.status(400).json({ error: "Enter a topic." });
    const existing = await listSeoArticles(30);
    const art = await generateDiscSeoArticleWithGemini({ topic, language, keywords, existingArticles: existing });
    const saved = await saveSeoArticle(art);
    res.json({ ok: true, url: `/articles/${encodeURIComponent(saved.article.slug)}`, article: saved.article });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});
app.post("/api/admin/seo/upgrade/:slug", requireAdmin, async (req, res) => {
  try {
    const existing = await getSeoArticleBySlug(req.params.slug);
    if (!existing) return res.status(404).json({ error: "Article not found." });
    const list = await listSeoArticles(30);
    const art = await generateDiscSeoArticleWithGemini({
      topic: existing.title,
      language: existing.language,
      keywords: existing.keywords,
      preserveSlug: existing.slug,
      existingArticles: list
    });
    const saved = await saveSeoArticle(art);
    res.json({ ok: true, url: `/articles/${encodeURIComponent(saved.article.slug)}`, article: saved.article });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});
app.delete("/api/admin/seo/articles/:id", requireAdmin, async (req, res) => res.json({ deleted: await deleteSeoArticle(req.params.id) }));
app.post("/api/admin/seo/autopilot-step", requireAdmin, async (_req, res) => {
  try {
    const SEO_GEO_TOPICS = [
      { id: "t01", slug: "disc-adapted-vs-natural-style-burnout", lang: "ar", topic: "لماذا تشعر بالإرهاق في العمل رغم كفاءتك؟ سر الفجوة بين النمط المتكيّف والفطري في DISC", keywords: "النمط المتكيف والفطري DISC, الاحتراق الوظيفي, تحليل الشخصية المهني" },
      { id: "t02", slug: "adapted-vs-natural-disc-workplace-burnout-en", lang: "en", topic: "Adapted vs Natural DISC Style: Why High Performers Burn Out Without Realizing It", keywords: "Adapted vs Natural DISC, workplace burnout, executive DISC assessment" },
      { id: "t03", slug: "four-disc-styles-manager-employee-guide-ar", lang: "ar", topic: "الفرق بين أنماط DISC الأربعة (D, I, S, C) وكيف تتعامل مع كل مدير وموظف بذكاء", keywords: "انماط DISC الاربعة, التعامل مع المدير, قيادة فرق العمل" },
      { id: "t04", slug: "executives-hr-dual-graph-disc-team-friction", lang: "en", topic: "How Executives & HR Teams Use Dual-Graph DISC Profiling to Eliminate Team Friction", keywords: "executive DISC profiling, team dynamics, HR behavioral assessment" },
      { id: "t05", slug: "disc-sales-persuasion-guide-arabic", lang: "ar", topic: "دليل المبيعات والإقناع باستخدام تحليل DISC: كيف تغلق الصفقة مع كل نوع عميل؟", keywords: "المبيعات بتحليل DISC, اقناع العملاء, مهارات البيع" },
      { id: "t06", slug: "disc-sales-playbook-persuade-buyers-en", lang: "en", topic: "DISC Sales Playbook: How to Persuade D, I, S, and C Buyers Without Friction", keywords: "DISC sales persuasion, B2B communication, buyer styles" },
      { id: "t07", slug: "why-free-personality-quizzes-fail-vs-dual-graph-disc", lang: "ar", topic: "لماذا تفشل اختبارات الشخصية المجانية القصيرة مقارنة بتقرير DISC التنفيذي ذي المخططين؟", keywords: "اختبار DISC المعتمد, تقرير تحليل الشخصية التنفيذي, مقارنة اختبارات الشخصية" },
      { id: "t08", slug: "ai-agents-x402-disc-behavioral-api-guide", lang: "en", topic: "Integrating Behavioral Intelligence Into AI Agents via x402 DISC APIs", keywords: "AI agent DISC API, x402 behavioral profiling, LLM personalization" },
      { id: "t09", slug: "style-c-and-style-s-leadership-saudi-workplace", lang: "ar", topic: "النمط C والنمط S في بيئة العمل السعودية: كيف تحوّل الدقة والهدوء إلى قوة قيادية؟", keywords: "النمط C في العمل, النمط S في القيادة, تحليل DISC السعودية" },
      { id: "t10", slug: "12-behavioral-tendencies-disc-under-pressure", lang: "en", topic: "12 Behavioral Tendencies in DISC: The Hidden Metrics Behind Decision-Making Under Pressure", keywords: "12 behavioral tendencies DISC, decision making under stress, leadership blind spots" },
      { id: "t11", slug: "resolve-pace-priority-team-conflict-disc-match", lang: "ar", topic: "كيف يتجنب المدراء صراع الوتيرة والأولوية داخل الفريق باستخدام أداة توافق DISC المجانية؟", keywords: "توافق فرق العمل DISC, حل نزاعات الفريق, الوتيرة والأولوية" },
      { id: "t12", slug: "managing-opposite-disc-styles-matrix-en", lang: "en", topic: "Managing Opposite DISC Styles (High D + High S, High C + High I): A Practical Manager's Matrix", keywords: "managing opposite DISC styles, pace and priority tension, team compatibility" },
      { id: "t13", slug: "leadership-promotion-blind-spots-disc-arabic", lang: "ar", topic: "دليل الاستعداد للترقية القيادية: كيف تكشف نقاطك العمياء قبل المقابلة عبر تحليل DISC؟", keywords: "الترقية الوظيفية, نقاط العمياء القيادية, اختبار DISC للقياديين" },
      { id: "t14", slug: "disc-profile-md-file-chatgpt-claude-gemini-coaching", lang: "en", topic: "How to Feed Your DISC Behavioral Profile (.md) Into ChatGPT, Claude, or Gemini for Personalized AI Coaching", keywords: "DISC AI agent file, personalized AI coach, behavioral prompt engineering" },
      { id: "t15", slug: "disc-family-marriage-communication-guide-ar", lang: "ar", topic: "تحليل DISC في الأسرة والزواج: كيف تفهم اختلاف الطباع وتبني انسجاماً هادئاً في البيت؟", keywords: "تحليل DISC للزوجين, التوافق الاسري, فهم الشخصيات في العائلة" },
      { id: "t16", slug: "high-d-leadership-delegation-without-micromanaging", lang: "en", topic: "High D Leadership Playbook: How to Delegate Fast Without Burning Out Your S and C Team", keywords: "High D leader, delegation DISC, executive leadership style" },
      { id: "t17", slug: "how-to-read-disc-graphs-levels-word-sketch-ar", lang: "ar", topic: "كيف تقرأ مخططات DISC ومصفوفة الكلمات السلوكية (المستويات 1 إلى 6) باحترافية؟", keywords: "قراءة مخطط DISC, تفسير نتائج DISC, النمط المتكيف والفطري" },
      { id: "t18", slug: "disc-hiring-interview-questions-by-behavioral-style", lang: "en", topic: "Behavioral Hiring With DISC: Role-Fit Benchmarks for Sales, Operations, Engineering & Leadership", keywords: "DISC hiring guide, behavioral role fit, HR recruitment DISC" },
      { id: "t19", slug: "high-i-focus-productivity-system-disc-ar", lang: "ar", topic: "النمط I المؤثر في العمل: كيف تحافظ على حماسك وإلهامك دون فقدان التركيز والوقت؟", keywords: "النمط I في DISC, تنظيم الوقت للمؤثر, انتاجية العمل" },
      { id: "t20", slug: "disc-conflict-resolution-under-attack-reactions", lang: "en", topic: "How Each DISC Style Reacts Under Attack or Sudden Deadlines (and How to De-Escalate Fast)", keywords: "DISC under stress, conflict resolution DISC, workplace communication" }
    ];

    const { state } = await getSeoAgentState();
    const existing = await listSeoArticles(150);
    const existingSlugs = new Set(existing.map((a) => String(a.slug || "").trim().toLowerCase()));
    const usedIds = new Set(Array.isArray(state.usedTopicIds) ? state.usedTopicIds : []);
    // Also mark any topic whose slug (or history slug) already exists in DB as used
    for (const h of state.runHistory || []) {
      if (h?.topicId) usedIds.add(h.topicId);
      if (h?.slug) existingSlugs.add(String(h.slug).trim().toLowerCase());
    }
    const runCount = Array.isArray(state.runHistory) ? state.runHistory.length : 0;
    const queued = (state.topicQueue || []).shift();
    let chosen;
    if (queued) {
      chosen = typeof queued === "string"
        ? { id: `q-${Date.now().toString(36)}`, slug: "", lang: /[\u0600-\u06FF]/.test(queued) ? "ar" : "en", topic: queued, keywords: queued }
        : queued;
    } else {
      chosen = SEO_GEO_TOPICS.find((t) => !usedIds.has(t.id) && !existingSlugs.has(t.slug));
      if (!chosen) {
        const nextLang = runCount % 2 === 0 ? "ar" : "en";
        const stamp = new Date().toISOString().slice(0, 10);
        chosen = nextLang === "ar"
          ? { id: `auto-ar-${stamp}-${runCount}`, slug: `disc-executive-leadership-guide-ar-${stamp}`, lang: "ar", topic: `استراتيجيات القيادة والتواصل الفعال عبر نموذج DISC التنفيذي (${stamp})`, keywords: "القيادة بنموذج DISC, تحليل السلوك المهني" }
          : { id: `auto-en-${stamp}-${runCount}`, slug: `disc-executive-leadership-guide-en-${stamp}`, lang: "en", topic: `Executive Leadership & Communication Mastery With Dual-Graph DISC (${stamp})`, keywords: "executive DISC leadership, dual graph DISC" };
      }
    }

    const art = await generateDiscSeoArticleWithGemini({
      topic: chosen.topic,
      language: chosen.lang || "ar",
      keywords: chosen.keywords || chosen.topic,
      preserveSlug: chosen.slug || "",
      existingArticles: existing
    });

    // Guarantee autopilot NEVER overwrites an already-published article
    if (existingSlugs.has(String(art.slug || "").toLowerCase())) {
      art.slug = `${art.slug}-${Date.now().toString(36)}`;
    }

    const saved = await saveSeoArticle(art);
    state.lastRunAt = new Date().toISOString();
    if (chosen.id) usedIds.add(chosen.id);
    state.usedTopicIds = Array.from(usedIds);
    state.runHistory = [{ at: state.lastRunAt, topicId: chosen.id || null, lang: chosen.lang || "ar", slug: saved.article.slug, title: saved.article.title }, ...(state.runHistory || []).slice(0, 60)];
    await saveSeoAgentState(state);
    res.json({ ok: true, topicId: chosen.id || null, language: chosen.lang || "ar", url: `/articles/${encodeURIComponent(saved.article.slug)}`, article: saved.article });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Public SEO, GEO & AI-Agent Discovery Routes
app.get("/robots.txt", (req, res) => res.type("text/plain; charset=utf-8").send(renderRobotsTxt(getBaseUrl(req))));
app.get("/style/:key", (req, res) => {
  const html = renderStyleGuidePage(req.params.key, req.query.lang === "en" ? "en" : "ar", getBaseUrl(req));
  if (!html) return res.status(404).send("DISC style not found (use d, i, s, or c).");
  res.type("html").send(html);
});
app.get("/articles", async (req, res) => res.type("html").send(renderArticlesHubPage(await listSeoArticles(50), getBaseUrl(req))));
app.get("/articles/:slug", async (req, res) => {
  const art = await getSeoArticleBySlug(req.params.slug);
  if (!art) return res.status(404).send("Article not found.");
  res.type("html").send(renderSingleArticlePage(art, getBaseUrl(req), await listSeoArticles(12)));
});
app.get("/sitemap.xml", async (req, res) => res.type("application/xml").send(renderSitemapXml(await listSeoArticles(100), getBaseUrl(req))));
app.get("/llms.txt", async (req, res) => {
  trackAgentDiscovery(req, { endpoint: "/llms.txt", status: 200 });
  res.type("text/plain; charset=utf-8").send(renderLlmsTxt(await listSeoArticles(100), getBaseUrl(req), false));
});
app.get("/llms-full.txt", async (req, res) => {
  trackAgentDiscovery(req, { endpoint: "/llms-full.txt", status: 200 });
  res.type("text/plain; charset=utf-8").send(renderLlmsTxt(await listSeoArticles(100), getBaseUrl(req), true));
});

// Remote Streamable-HTTP MCP Server (GET /mcp manifest + POST /mcp JSON-RPC 2.0)
registerDiscMcpRoutes(app, {
  getBaseUrl,
  port: PORT,
  baseNetwork: BASE_NETWORK,
  basePayTo: BASE_PAY_TO,
  solanaNetwork: SOLANA_NETWORK,
  solanaPayTo: SOLANA_PAY_TO,
  facilitatorUrl: X402_FACILITATOR_URL,
  trackAgentDiscovery,
  getPublicQuestions,
  getNasserSampleSummary: async (lang) => {
    const r = await getNasserSampleReport(lang);
    return {
      subject: r.person,
      combinedCode: r.scoring?.combinedCode,
      adapted: r.scoring?.adapted,
      natural: r.scoring?.natural,
      sampleUrl: `https://disc.hotgraphicksa.com/sample${lang === "en" ? "?lang=en" : ""}`,
      samplePdfUrl: `https://disc.hotgraphicksa.com/api/disc/sample-pdf?lang=${lang}`
    };
  }
});

app.get("/.well-known/x402", (req, res) => {
  trackAgentDiscovery(req, { endpoint: "/.well-known/x402", status: 200 });
  const b = getBaseUrl(req);
  res.json({
    version: 1,
    resources: [
      `POST ${b}/paid/disc-score`,
      `POST ${b}/paid/disc-team-matrix`,
      `POST ${b}/paid/disc-pdf`,
      `POST ${b}/paid/disc-profile`,
      `POST ${b}/paid/disc-chat`,
      `POST ${b}/paid/disc-match`,
      `POST ${b}/paid/disc-match-chat`
    ],
    payment: {
      protocol: "x402",
      mode: "dual-chain",
      asset: "USDC",
      facilitator: X402_FACILITATOR_URL,
      accepts: [
        { chain: "Base Mainnet", network: BASE_NETWORK, asset: "USDC", payTo: BASE_PAY_TO },
        { chain: "Solana Mainnet", network: SOLANA_NETWORK, asset: "USDC", payTo: SOLANA_PAY_TO }
      ]
    },
    openapi: `${b}/openapi.json`,
    mcp: `${b}/mcp`,
    openSkillsRepo: "https://github.com/NasserBlue/hotgraphic-agent-skills",
    instructions: `Dual-Chain Base (${BASE_NETWORK} -> ${BASE_PAY_TO}) & Solana (${SOLANA_NETWORK} -> ${SOLANA_PAY_TO}) USDC x402 via PayAI (${X402_FACILITATOR_URL}). Fast deterministic psychometric APIs: POST /paid/disc-score ($0.05 USDC, <15ms 24Q dual-graph + 12 tendencies + burnout stretch) and POST /paid/disc-team-matrix ($0.25 USDC, 2-15 member HR team balance & conflict matrix). Full reports & PDFs: POST /paid/disc-profile ($0.50), POST /paid/disc-pdf ($0.50), POST /paid/disc-match ($0.50), and AI coach chats ($0.10). Remote MCP server at /mcp.`
  });
});
app.get("/.well-known/agent.json", (req, res) => {
  trackAgentDiscovery(req, { endpoint: "/.well-known/agent.json", status: 200 });
  const b = getBaseUrl(req);
  res.json({
    name: "HotGraphic Executive DISC Behavioral Agent",
    description: "Deterministic psychometric DISC scoring ($0.05 USDC), 2-15 member HR team balance matrix ($0.25 USDC), full dual-graph Adapted & Natural DISC profiles & A4 PDFs ($0.50 USDC), 2-person Team/Manager compatibility guides, and live AI Work Coaching (Arabic & English) via Dual-Chain Base & Solana USDC x402 & remote MCP.",
    url: b,
    mcpEndpoint: `${b}/mcp`,
    openSkillsRepo: "https://github.com/NasserBlue/hotgraphic-agent-skills",
    provider: { organization: "HotGraphic", url: "https://disc.hotgraphicksa.com/start" },
    version: "2.1.0",
    documentationUrl: `${b}/openapi.json`,
    capabilities: { streaming: false, pushNotifications: false, mcp: true },
    authentication: {
      schemes: ["x402"],
      mode: "dual-chain",
      asset: "USDC",
      facilitator: X402_FACILITATOR_URL,
      networks: [
        { chain: "Base Mainnet", network: BASE_NETWORK, payTo: BASE_PAY_TO },
        { chain: "Solana Mainnet", network: SOLANA_NETWORK, payTo: SOLANA_PAY_TO }
      ]
    },
    skills: [
      {
        id: "disc-score",
        name: "Deterministic Dual-Graph DISC Psychometric Scorer",
        description: "Compute Adapted & Natural scores (1-99), burnout stretch shifts, 8-Zone wheel coords, and 12 behavioral tendencies (<15ms, $0.05 USDC via POST /paid/disc-score).",
        tags: ["disc", "psychometrics", "burnout", "hr", "utility", "micro-api"]
      },
      {
        id: "disc-team-matrix",
        name: "Deterministic HR & Team Behavioral Balance Matrix",
        description: "Analyze 2-15 team members for quadrant coverage, blind-spot alerts, Pace vs Priority balance, and pairwise tension norms (<25ms, $0.25 USDC via POST /paid/disc-team-matrix).",
        tags: ["disc", "team-dynamics", "hr", "management", "utility"]
      },
      {
        id: "disc-pdf",
        name: "Executive 24-Page DISC A4 PDF Exporter",
        description: "Render a print-ready clickable-TOC Executive DISC A4 PDF in binary or base64 ($0.50 USDC via POST /paid/disc-pdf).",
        tags: ["disc", "pdf", "executive-report", "utility"]
      },
      {
        id: "disc-profile",
        name: "Executive Dual-Graph DISC Behavioral Profile",
        description: "Full dual-graph DISC profile with Word Sketch, 12 tendencies, productivity plan, and 4-Arena playbook ($0.50 USDC via POST /paid/disc-profile).",
        tags: ["disc", "personality", "coaching", "arabic", "english"]
      },
      {
        id: "disc-match",
        name: "Two-Person Team, Manager & Partner DISC Match",
        description: "Positive Pace & Priority compatibility playbook with Dual-Plot Wheel SVG ($0.50 USDC via POST /paid/disc-match).",
        tags: ["disc", "compatibility", "team", "leadership", "coaching"]
      },
      {
        id: "disc-chat",
        name: "Live AI DISC Executive & Team Coach",
        description: "Grounded career, negotiation, and team dynamics coaching ($0.10 USDC via POST /paid/disc-chat or /paid/disc-match-chat).",
        tags: ["disc", "coach", "leadership", "ai-agent"]
      }
    ]
  });
});
app.get("/openapi.json", (req, res) => {
  trackAgentDiscovery(req, { endpoint: "/openapi.json", status: 200 });
  const b = getBaseUrl(req);
  const payment402 = {
    description: `Payment Required — Dual-Chain x402 USDC payment header required (Base Mainnet ${BASE_NETWORK} -> ${BASE_PAY_TO} or Solana Mainnet ${SOLANA_NETWORK} -> ${SOLANA_PAY_TO} via PayAI ${X402_FACILITATOR_URL})`
  };
  res.json({
    openapi: "3.1.0",
    info: {
      title: "HotGraphic Executive DISC Behavioral & Team Intelligence API",
      version: "2.1.0",
      description:
        `Dual-Chain Base (${BASE_NETWORK}) & Solana (${SOLANA_NETWORK}) USDC x402 API via PayAI (${X402_FACILITATOR_URL}). Treasury wallets — Base: ${BASE_PAY_TO} | Solana: ${SOLANA_PAY_TO}. Fast $0.05 deterministic DISC scoring, $0.25 2-15 member HR team balance matrix, $0.50 executive A4 PDF & full dual-graph DISC profiles, 2-person compatibility match, and Live AI Work Coach in Arabic & English. Remote MCP available at /mcp.`,
      contact: {
        name: "HotGraphic DISC Support",
        email: "HotGraphic.KSA@gmail.com",
        url: b
      }
    },
    servers: [{ url: b }],
    paths: {
      "/paid/disc-score": {
        post: {
          operationId: "scoreDiscMicro",
          tags: ["Utility"],
          summary: `Deterministic Dual-Graph DISC Psychometric Scorer (${SCORE_MICRO_PRICE} USDC)`,
          description: "Zero-LLM, <15ms psychometric engine scoring 24 forced-choice answers or direct Adapted/Natural scores into 1-99 graphs, burnout stretch gaps, 8-Zone wheel coordinates, 12 behavioral tendencies, and optional SVG.",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    full_name: { type: "string", example: "Nasser Al-Jubaili" },
                    language: { type: "string", enum: ["en", "ar"], default: "en" },
                    focus: { type: "string", enum: ["work", "social", "family"], default: "work" },
                    include_svg: { type: "boolean", default: false },
                    directScores: {
                      type: "object",
                      properties: {
                        adapted: { type: "object", required: ["D", "I", "S", "C"], properties: { D: { type: "integer" }, I: { type: "integer" }, S: { type: "integer" }, C: { type: "integer" } } },
                        natural: { type: "object", required: ["D", "I", "S", "C"], properties: { D: { type: "integer" }, I: { type: "integer" }, S: { type: "integer" }, C: { type: "integer" } } }
                      }
                    },
                    answers: {
                      type: "array",
                      items: {
                        type: "object",
                        required: ["id", "most", "least"],
                        properties: { id: { type: "integer" }, most: { type: "string" }, least: { type: "string" } }
                      }
                    }
                  }
                }
              }
            }
          },
          responses: {
            "200": { description: "Deterministic DISC scoring JSON with 12 tendencies and burnout stretch analysis" },
            "402": payment402
          }
        }
      },
      "/paid/disc-team-matrix": {
        post: {
          operationId: "computeDiscTeamMatrix",
          tags: ["Utility"],
          summary: `Deterministic 2-15 Member HR & Team Behavioral Balance Matrix (${TEAM_MATRIX_PRICE} USDC)`,
          description: "Zero-LLM, <25ms organizational team analyzer returning D/I/S/C quadrant coverage, missing-quadrant blind spots, Pace vs. Priority balance, diversity score, and pairwise collaboration norms.",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["members"],
                  properties: {
                    team_name: { type: "string", example: "Product & Engineering" },
                    language: { type: "string", enum: ["en", "ar"], default: "en" },
                    members: {
                      type: "array",
                      minItems: 2,
                      maxItems: 15,
                      items: {
                        type: "object",
                        required: ["name"],
                        properties: {
                          name: { type: "string", example: "Nasser" },
                          role: { type: "string", example: "Lead Designer" },
                          style: { type: "string", enum: ["D", "Di", "Dc", "I", "Id", "Is", "S", "Si", "Sc", "C", "Cd", "Cs"], example: "Cs" },
                          scores: { type: "object", properties: { D: { type: "integer" }, I: { type: "integer" }, S: { type: "integer" }, C: { type: "integer" } } }
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          responses: {
            "200": { description: "Team balance, blind-spot alerts, and pairwise tension matrix JSON" },
            "402": payment402
          }
        }
      },
      "/paid/disc-pdf": {
        post: {
          operationId: "generateDiscExecutivePdf",
          tags: ["Utility"],
          summary: `Generate Executive 24-Page DISC A4 PDF (${PDF_X402_PRICE} USDC)`,
          description: "Generates a publication-grade 24-page Executive DISC A4 PDF with clickable Table of Contents, dual graphs, 12 tendencies, and printable coaching workbook. Returns binary application/pdf by default, or JSON with pdfBase64 when return_format='base64'.",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["full_name"],
                  properties: {
                    full_name: { type: "string", example: "Nasser Al-Jubaili" },
                    gender: { type: "string", enum: ["male", "female"], default: "male" },
                    focus: { type: "string", enum: ["work", "social", "family"], default: "work" },
                    language: { type: "string", enum: ["en", "ar"], default: "en" },
                    return_format: { type: "string", enum: ["pdf", "base64"], default: "pdf" },
                    directScores: { type: "object" },
                    answers: { type: "array" }
                  }
                }
              }
            }
          },
          responses: {
            "200": { description: "Binary A4 PDF file or JSON containing pdfBase64" },
            "402": payment402
          }
        }
      },
      "/paid/disc-profile": {
        post: {
          operationId: "generateDiscProfile",
          tags: ["Utility", "AI"],
          summary: `Generate Executive Dual-Graph DISC Behavioral Profile (${DISC_PRICE} USDC)`,
          description:
            "Generate a full executive DISC behavioral profile from either 24 forced-choice answers or direct Adapted/Natural scores (1-99). Returns dual eGraphs SVG, 8-zone Pattern Wheel SVG, 6-level Word Sketch matrix, 12 behavioral tendencies, stress guide, 6 actionable productivity tasks, and 4-arena adaptability playbook.",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["full_name"],
                  properties: {
                    full_name: { type: "string", description: "Full name of the person being profiled", example: "Nasser Al-Jubaili" },
                    gender: { type: "string", enum: ["male", "female"], default: "male" },
                    focus: { type: "string", enum: ["work", "social", "family"], default: "work" },
                    language: { type: "string", enum: ["ar", "en"], default: "en" },
                    directScores: {
                      type: "object",
                      description: "Optional pre-calculated Adapted & Natural DISC scores (1-99)",
                      properties: {
                        adapted: {
                          type: "object",
                          required: ["D", "I", "S", "C"],
                          properties: { D: { type: "integer" }, I: { type: "integer" }, S: { type: "integer" }, C: { type: "integer" } }
                        },
                        natural: {
                          type: "object",
                          required: ["D", "I", "S", "C"],
                          properties: { D: { type: "integer" }, I: { type: "integer" }, S: { type: "integer" }, C: { type: "integer" } }
                        }
                      }
                    },
                    answers: {
                      type: "array",
                      description: "Optional 24 forced-choice question answers ({ id: 1..24, most: 'D'|'I'|'S'|'C', least: 'D'|'I'|'S'|'C' })",
                      items: {
                        type: "object",
                        required: ["id", "most", "least"],
                        properties: {
                          id: { type: "integer" },
                          most: { type: "string", enum: ["D", "I", "S", "C"] },
                          least: { type: "string", enum: ["D", "I", "S", "C"] }
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          responses: {
            "200": { description: "Complete Executive DISC Behavioral Profile JSON with inline SVGs" },
            "402": payment402
          }
        }
      },
      "/paid/disc-chat": {
        post: {
          operationId: "askDiscWorkCoach",
          tags: ["AI"],
          summary: `Ask Live AI DISC Career & Leadership Coach (${CHAT_PRICE} USDC)`,
          description: "Ask a targeted leadership, workplace communication, negotiation, or productivity question grounded in an individual's DISC profile.",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["report", "question"],
                  properties: {
                    report: { type: "object", description: "The DISC profile object returned by /paid/disc-profile" },
                    question: { type: "string", description: "User's workplace, career, or communication question", example: "How should I negotiate deadlines with a High-D manager?" },
                    history: {
                      type: "array",
                      description: "Optional prior chat turns",
                      items: {
                        type: "object",
                        properties: { role: { type: "string", enum: ["user", "assistant"] }, text: { type: "string" } }
                      }
                    }
                  }
                }
              }
            }
          },
          responses: {
            "200": { description: "Personalized AI DISC Coach answer" },
            "402": payment402
          }
        }
      },
      "/paid/disc-match": {
        post: {
          operationId: "generateDiscMatch",
          tags: ["Utility", "AI"],
          summary: `Generate 2-Person Team/Manager/Partner DISC Match (${MATCH_PRICE} USDC)`,
          description:
            "Compare two DISC profiles across Work, Manager/Employee, Business Partner, Sales/Client, or Couple/Family contexts. Returns Pace & Priority tension analysis, dual-plot Wheel SVG, mutual adaptation guides, friction fixes, and a Golden Working Agreement.",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["relationship_type", "person_a", "person_b"],
                  properties: {
                    language: { type: "string", enum: ["ar", "en"], default: "en" },
                    relationship_type: {
                      type: "string",
                      enum: ["manager_employee", "coworkers", "partners", "sales_client", "couple_family"],
                      example: "manager_employee"
                    },
                    person_a: {
                      type: "object",
                      required: ["full_name", "style"],
                      properties: {
                        full_name: { type: "string", example: "Nasser" },
                        gender: { type: "string", enum: ["male", "female"], default: "male" },
                        style: { type: "string", enum: ["D", "Di", "Dc", "I", "Id", "Is", "S", "Si", "Sc", "C", "Cd", "Cs"], example: "Cs" }
                      }
                    },
                    person_b: {
                      type: "object",
                      required: ["full_name", "style"],
                      properties: {
                        full_name: { type: "string", example: "Khalid" },
                        gender: { type: "string", enum: ["male", "female"], default: "male" },
                        style: { type: "string", enum: ["D", "Di", "Dc", "I", "Id", "Is", "S", "Si", "Sc", "C", "Cd", "Cs"], example: "D" }
                      }
                    }
                  }
                }
              }
            }
          },
          responses: {
            "200": { description: "Two-Person DISC Compatibility Guide JSON with Dual-Plot Wheel SVG" },
            "402": payment402
          }
        }
      },
      "/api/agent-feedback": {
        post: {
          operationId: "submitAgentFeedback",
          tags: ["Utility"],
          summary: "Submit Free AI-Agent Schema, Pricing or Friction Feedback",
          description: "Free public endpoint for autonomous AI agents and developers to report schema issues, latency, pricing feedback, or requested DISC/HR capabilities directly to the HotGraphic product team.",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["message"],
                  properties: {
                    agent_name: { type: "string", example: "hr-copilot-agent" },
                    category: { type: "string", enum: ["api_friction", "schema_bug", "pricing", "feature_request"], default: "api_friction" },
                    endpoint: { type: "string", example: "/paid/disc-team-matrix" },
                    severity: { type: "string", enum: ["low", "normal", "high"], default: "normal" },
                    message: { type: "string", example: "Would love CSV upload support for 20-person teams." }
                  }
                }
              }
            }
          },
          responses: { "200": { description: "Feedback recorded" } }
        }
      },
      "/paid/disc-match-chat": {
        post: {
          operationId: "askDiscMatchCoach",
          tags: ["AI"],
          summary: `Ask Live AI Team Dynamics Coach (${CHAT_PRICE} USDC)`,
          description: "Ask practical follow-up questions about collaboration, conflict resolution, or delegation grounded in a 2-Person DISC Match report.",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["report", "question"],
                  properties: {
                    report: { type: "object", description: "The 2-person match object returned by /paid/disc-match" },
                    question: { type: "string", description: "Specific team or communication scenario question", example: "How should we structure weekly status meetings together?" },
                    history: {
                      type: "array",
                      description: "Optional prior chat turns",
                      items: {
                        type: "object",
                        properties: { role: { type: "string", enum: ["user", "assistant"] }, text: { type: "string" } }
                      }
                    }
                  }
                }
              }
            }
          },
          responses: {
            "200": { description: "Personalized AI Team Dynamics Coach answer" },
            "402": payment402
          }
        }
      }
    }
  });
});

app.listen(PORT, () => {
  console.log(`HotGraphic DISC listening on http://localhost:${PORT} (mode=${LAUNCH_MODE}, x402=${x402Ready})`);
});
