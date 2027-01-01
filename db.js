/**
 * HotGraphic DISC — Supabase Auth + Cloud Database (`disc_` tables) with automatic local JSON fallback.
 * Safe to share the same FREE Supabase project as Zodiac with zero table conflicts!
 */

import fs from "fs";
import crypto from "crypto";
import path from "path";
import { fileURLToPath } from "url";
import { createClient } from "@supabase/supabase-js";

const __dir = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dir, "data");

const SUPABASE_URL = process.env.SUPABASE_URL?.trim() || "";
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY?.trim() || "";
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || "";

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY && SUPABASE_SERVICE_ROLE_KEY);
export const supabaseAdmin = isSupabaseConfigured
  ? createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, { auth: { autoRefreshToken: false, persistSession: false } })
  : null;

export function getPublicSupabaseConfig() {
  return {
    enabled: Boolean(SUPABASE_URL && SUPABASE_ANON_KEY),
    url: SUPABASE_URL,
    anonKey: SUPABASE_ANON_KEY
  };
}

function readJson(file, fallback) {
  try {
    if (fs.existsSync(file)) return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {}
  return fallback;
}
function writeJson(file, data) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(file, JSON.stringify(data, null, 2), "utf8");
}

const LOCAL_CREDITS = path.join(DATA_DIR, "disc_user_credits.json");
const LOCAL_REPORTS = path.join(DATA_DIR, "disc_saved_reports.json");
const LOCAL_ARTICLES = path.join(DATA_DIR, "disc_seo_articles.json");
const LOCAL_AGENT = path.join(DATA_DIR, "disc_seo_agent_state.json");
const LOCAL_SUPPORT = path.join(DATA_DIR, "disc_support_messages.json");
const LOCAL_PROMOS = path.join(DATA_DIR, "disc_promo_codes.json");
const LOCAL_REVIEWS = path.join(DATA_DIR, "disc_reviews.json");
const LOCAL_SAMPLES = path.join(DATA_DIR, "disc_samples.json");

export async function getUserFromRequest(req) {
  if (!supabaseAdmin) return null;
  const auth = String(req.headers.authorization || "");
  if (!auth.startsWith("Bearer ")) return null;
  const token = auth.slice(7).trim();
  if (!token) return null;
  try {
    const { data, error } = await supabaseAdmin.auth.getUser(token);
    if (error || !data?.user) return null;
    return {
      id: data.user.id,
      email: data.user.email || "",
      name: data.user.user_metadata?.full_name || data.user.user_metadata?.name || ""
    };
  } catch {
    return null;
  }
}

function getDefaultSignupCredits() {
  const n = Number(process.env.DISC_FREE_SIGNUP_CREDITS ?? 0);
  return Number.isFinite(n) && n >= 0 ? Math.floor(n) : 0;
}
function getDefaultMatchCredits() {
  return 999;
}

function computeStatus(row) {
  const isVip = Boolean(row?.is_vip);
  const trialUntil = row?.trial_until || null;
  const isTrialActive = Boolean(trialUntil && new Date(trialUntil).getTime() > Date.now());
  return {
    credits: Number(row?.credits ?? 0),
    matchCredits: Number(row?.match_credits ?? 0),
    isVip,
    trialUntil,
    isTrialActive,
    hasUnlimited: isVip || isTrialActive
  };
}

export async function getUserBalances(user) {
  if (!user?.id) return { credits: 0, matchCredits: 0, isVip: false, trialUntil: null, isTrialActive: false, hasUnlimited: false };
  const defC = getDefaultSignupCredits();
  const defM = getDefaultMatchCredits();

  if (supabaseAdmin) {
    const { data } = await supabaseAdmin.from("disc_user_credits").select("*").eq("user_id", user.id).maybeSingle();
    if (data) return computeStatus(data);
    const fresh = { user_id: user.id, user_email: user.email || "", credits: defC, match_credits: defM, is_vip: false, trial_until: null };
    await supabaseAdmin.from("disc_user_credits").upsert(fresh);
    return computeStatus(fresh);
  }

  const all = readJson(LOCAL_CREDITS, {});
  if (!all[user.id]) {
    all[user.id] = { user_id: user.id, user_email: user.email || "", credits: defC, match_credits: defM, is_vip: false, trial_until: null };
    writeJson(LOCAL_CREDITS, all);
  }
  return computeStatus(all[user.id]);
}

export async function consumeUserCredit(user) {
  const bal = await getUserBalances(user);
  if (bal.hasUnlimited) return { ok: true, ...bal };
  if (bal.credits <= 0) return { ok: false, ...bal };
  const next = bal.credits - 1;
  if (supabaseAdmin) {
    await supabaseAdmin.from("disc_user_credits").update({ credits: next, updated_at: new Date().toISOString() }).eq("user_id", user.id);
  } else {
    const all = readJson(LOCAL_CREDITS, {});
    if (all[user.id]) { all[user.id].credits = next; writeJson(LOCAL_CREDITS, all); }
  }
  return { ok: true, ...bal, credits: next };
}

export async function consumeMatchCredit(user) {
  const bal = await getUserBalances(user);
  if (bal.hasUnlimited) return { ok: true, ...bal };
  let nextMatch = bal.matchCredits;
  let nextUniversal = bal.credits;
  if (nextMatch > 0) nextMatch -= 1;
  else if (nextUniversal > 0) nextUniversal -= 1;
  else return { ok: false, ...bal };

  if (supabaseAdmin) {
    await supabaseAdmin.from("disc_user_credits").update({
      credits: nextUniversal,
      match_credits: nextMatch,
      updated_at: new Date().toISOString()
    }).eq("user_id", user.id);
  } else {
    const all = readJson(LOCAL_CREDITS, {});
    if (all[user.id]) {
      all[user.id].credits = nextUniversal;
      all[user.id].match_credits = nextMatch;
      writeJson(LOCAL_CREDITS, all);
    }
  }
  return { ok: true, ...bal, credits: nextUniversal, matchCredits: nextMatch };
}

export async function grantUserCredits(user, amount = 1) {
  const bal = await getUserBalances(user);
  const next = bal.credits + Math.max(1, Number(amount) || 1);
  if (supabaseAdmin) {
    await supabaseAdmin.from("disc_user_credits").upsert({
      user_id: user.id,
      user_email: user.email || "",
      credits: next,
      match_credits: bal.matchCredits,
      is_vip: bal.isVip,
      trial_until: bal.trialUntil,
      updated_at: new Date().toISOString()
    });
  } else {
    const all = readJson(LOCAL_CREDITS, {});
    all[user.id] = { ...(all[user.id] || {}), user_id: user.id, user_email: user.email || "", credits: next, match_credits: bal.matchCredits };
    writeJson(LOCAL_CREDITS, all);
  }
  return { ...bal, credits: next };
}

export async function listUserCreditsAdmin(limit = 150) {
  if (supabaseAdmin) {
    const { data, error } = await supabaseAdmin
      .from("disc_user_credits")
      .select("*")
      .order("updated_at", { ascending: false })
      .limit(limit);
    if (!error && data) return data;
  }
  return Object.values(readJson(LOCAL_CREDITS, {}));
}

export async function adminSetUserBalances({ email, userId, credits, matchCredits, isVip, trialUntil }) {
  const cleanEmail = String(email || "").trim().toLowerCase();
  if (supabaseAdmin) {
    let targetId = userId;
    if (!targetId && cleanEmail) {
      const { data } = await supabaseAdmin.from("disc_user_credits").select("*").ilike("user_email", cleanEmail).maybeSingle();
      if (data) targetId = data.user_id;
    }
    if (!targetId) throw new Error("User not found yet — ask them to sign in once with Google first.");
    const patch = { updated_at: new Date().toISOString() };
    if (typeof credits === "number") patch.credits = Math.max(0, Math.floor(credits));
    if (typeof matchCredits === "number") patch.match_credits = Math.max(0, Math.floor(matchCredits));
    if (typeof isVip === "boolean") patch.is_vip = isVip;
    if (trialUntil !== undefined) patch.trial_until = trialUntil;
    const { data, error } = await supabaseAdmin.from("disc_user_credits").update(patch).eq("user_id", targetId).select("*").single();
    if (error) throw new Error(error.message);
    return data;
  }

  const all = readJson(LOCAL_CREDITS, {});
  const row = Object.values(all).find((u) => u.user_id === userId || (cleanEmail && String(u.user_email || "").toLowerCase() === cleanEmail));
  if (!row) throw new Error("User not found.");
  if (typeof credits === "number") row.credits = Math.max(0, Math.floor(credits));
  if (typeof matchCredits === "number") row.match_credits = Math.max(0, Math.floor(matchCredits));
  if (typeof isVip === "boolean") row.is_vip = isVip;
  if (trialUntil !== undefined) row.trial_until = trialUntil;
  row.updated_at = new Date().toISOString();
  writeJson(LOCAL_CREDITS, all);
  return row;
}

const PROCESSED_ORDERS_LOCAL = new Set();

export async function hasPaymentOrder(orderId) {
  const id = String(orderId || "").trim();
  if (!id) return false;
  if (PROCESSED_ORDERS_LOCAL.has(id)) return true;
  if (supabaseAdmin) {
    const { data } = await supabaseAdmin
      .from("disc_payment_orders")
      .select("order_id")
      .eq("order_id", id)
      .maybeSingle();
    if (data?.order_id) {
      PROCESSED_ORDERS_LOCAL.add(id);
      return true;
    }
  }
  return false;
}

export async function recordPaymentOrder({ orderId, user, provider = "paypal", packId = "pack_1", amountUsd = 0, creditsGranted = 1 }) {
  const id = String(orderId || "").trim();
  if (!id) return false;
  if (!supabaseAdmin) {
    if (PROCESSED_ORDERS_LOCAL.has(id)) return false;
    PROCESSED_ORDERS_LOCAL.add(id);
    return true;
  }
  const { error } = await supabaseAdmin.from("disc_payment_orders").insert({
    order_id: id,
    user_id: user?.id || null,
    user_email: user?.email || "",
    provider,
    pack_id: packId,
    amount_usd: Number(amountUsd) || 0,
    credits_granted: Number(creditsGranted) || 1,
    status: "paid"
  });
  if (error) {
    if (error.code === "23505" || /duplicate key/i.test(error.message || "")) {
      PROCESSED_ORDERS_LOCAL.add(id);
      return false;
    }
    throw new Error(`Payment order record failed: ${error.message}`);
  }
  PROCESSED_ORDERS_LOCAL.add(id);
  return true;
}

// Saved Reports
export async function saveUserReport(user, report) {
  if (!user?.id || !report) return null;
  const isMatch = report.reportType === "disc-match";
  const record = {
    user_id: user.id,
    user_email: user.email || "",
    person_name: isMatch ? `${report.personA?.full_name} & ${report.personB?.full_name}` : (report.person?.full_name || "DISC Report"),
    style_code: isMatch ? `Match: ${report.personA?.pattern} ⇄ ${report.personB?.pattern}` : (report.scoring?.combinedCode || "DISC"),
    focus: isMatch ? report.relationship_type : (report.person?.focus || "work"),
    language: report.person?.language || report.language || "ar",
    report_json: report
  };
  if (supabaseAdmin) {
    const { data, error } = await supabaseAdmin.from("disc_saved_reports").insert(record).select("id, created_at").single();
    if (error) console.error("[db] saveUserReport Supabase error:", error.message);
    if (data) return data;
  }
  const list = readJson(LOCAL_REPORTS, []);
  const item = { id: `loc-${Date.now().toString(36)}`, ...record, created_at: new Date().toISOString() };
  list.unshift(item);
  writeJson(LOCAL_REPORTS, list.slice(0, 200));
  return { id: item.id, created_at: item.created_at };
}

export async function listUserReports(userId, limit = 40) {
  if (!userId) return [];
  if (supabaseAdmin) {
    const { data } = await supabaseAdmin
      .from("disc_saved_reports")
      .select("id, person_name, style_code, focus, language, created_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(limit);
    if (data) return data;
  }
  return readJson(LOCAL_REPORTS, []).filter((r) => r.user_id === userId).slice(0, limit);
}

export async function getUserReportById(userId, id) {
  if (!userId || !id) return null;
  if (supabaseAdmin) {
    const { data } = await supabaseAdmin.from("disc_saved_reports").select("*").eq("user_id", userId).eq("id", id).maybeSingle();
    if (data) return data;
  }
  return readJson(LOCAL_REPORTS, []).find((r) => r.user_id === userId && r.id === id) || null;
}

export async function deleteUserReport(userId, id) {
  if (!userId || !id) return false;
  if (supabaseAdmin) {
    const { error } = await supabaseAdmin.from("disc_saved_reports").delete().eq("user_id", userId).eq("id", id);
    if (!error) return true;
  }
  const list = readJson(LOCAL_REPORTS, []);
  const next = list.filter((r) => !(r.user_id === userId && r.id === id));
  writeJson(LOCAL_REPORTS, next);
  return next.length !== list.length;
}

function formatScoresTextFromReport(report) {
  if (!report || typeof report !== "object") return "";
  if (report.reportType === "disc-match") {
    const a = report.personA || {};
    const b = report.personB || {};
    return `Match: ${a.full_name || "A"} (${a.pattern || "?"}) ⇄ ${b.full_name || "B"} (${b.pattern || "?"})`;
  }
  const nat = report.scoring?.natural;
  const adp = report.scoring?.adapted;
  if (!nat || !adp) return "";
  return `N: D${nat.D} I${nat.I} S${nat.S} C${nat.C}, A: D${adp.D} I${adp.I} S${adp.S} C${adp.C}`;
}

export async function listAllReportsAdmin(limit = 150) {
  if (supabaseAdmin) {
    const { data, error } = await supabaseAdmin
      .from("disc_saved_reports")
      .select("id, user_email, person_name, style_code, focus, language, created_at, report_type:report_json->>reportType, nat:report_json->scoring->natural, adp:report_json->scoring->adapted, pA:report_json->personA, pB:report_json->personB")
      .order("created_at", { ascending: false })
      .limit(limit);
    if (error) {
      console.error("[db] listAllReportsAdmin error:", error.message);
      return { reports: [], error: error.message };
    }
    const reports = (data || []).map((r) => {
      let scores_text = "";
      if (r.report_type === "disc-match") {
        scores_text = `Match: ${r.pA?.full_name || "A"} (${r.pA?.pattern || "?"}) ⇄ ${r.pB?.full_name || "B"} (${r.pB?.pattern || "?"})`;
      } else if (r.nat && r.adp) {
        scores_text = `N: D${r.nat.D} I${r.nat.I} S${r.nat.S} C${r.nat.C}, A: D${r.adp.D} I${r.adp.I} S${r.adp.S} C${r.adp.C}`;
      }
      return {
        id: r.id,
        created_at: r.created_at,
        person_name: r.person_name || "Member",
        user_email: r.user_email || "",
        style_code: r.style_code || "DISC",
        scores_text,
        report_type: r.report_type === "disc-match" ? "match" : "disc",
        focus: r.focus || "work",
        language: r.language || "ar"
      };
    });
    return { reports, error: null };
  }
  const rows = readJson(LOCAL_REPORTS, []).slice(0, limit);
  return {
    reports: rows.map((r) => ({
      id: r.id,
      created_at: r.created_at,
      person_name: r.person_name || r.report_json?.person?.full_name || "Member",
      user_email: r.user_email || "",
      style_code: r.style_code || r.report_json?.scoring?.combinedCode || "DISC",
      scores_text: formatScoresTextFromReport(r.report_json),
      report_type: r.report_json?.reportType === "disc-match" ? "match" : "disc",
      focus: r.focus || "work",
      language: r.language || "ar"
    })),
    error: null
  };
}

export async function getReportByIdAdmin(id) {
  if (!id) return null;
  if (supabaseAdmin) {
    const { data } = await supabaseAdmin.from("disc_saved_reports").select("*").eq("id", id).maybeSingle();
    if (data) return data;
  }
  return readJson(LOCAL_REPORTS, []).find((r) => String(r.id) === String(id)) || null;
}

// SEO Articles
export async function listSeoArticles(limit = 50) {
  if (supabaseAdmin) {
    const { data, error } = await supabaseAdmin
      .from("disc_seo_articles")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(limit);
    if (!error && data) return data;
  }
  return readJson(LOCAL_ARTICLES, []).slice(0, limit);
}

export async function getSeoArticleBySlug(slug) {
  const clean = String(slug || "").trim().toLowerCase();
  if (!clean) return null;
  if (supabaseAdmin) {
    const { data, error } = await supabaseAdmin.from("disc_seo_articles").select("*").eq("slug", clean).maybeSingle();
    if (!error && data) return data;
  }
  return readJson(LOCAL_ARTICLES, []).find((a) => a.slug === clean) || null;
}

export async function saveSeoArticle(article) {
  const record = {
    slug: String(article.slug || "").trim().toLowerCase(),
    title: String(article.title || "").trim(),
    meta_description: String(article.meta_description || "").trim(),
    keywords: String(article.keywords || "").trim(),
    language: article.language === "en" ? "en" : "ar",
    body_html: String(article.body_html || "").trim()
  };
  if (supabaseAdmin) {
    const { data, error } = await supabaseAdmin.from("disc_seo_articles").upsert(record, { onConflict: "slug" }).select("*").single();
    if (!error && data) return { storage: "supabase-cloud", article: data };
  }
  const list = readJson(LOCAL_ARTICLES, []).filter((a) => a.slug !== record.slug);
  const full = { id: `loc-${Date.now()}`, ...record, created_at: new Date().toISOString() };
  list.unshift(full);
  writeJson(LOCAL_ARTICLES, list);
  return { storage: "local-file", article: full };
}

export async function deleteSeoArticle(idOrSlug) {
  const clean = String(idOrSlug || "").trim();
  if (supabaseAdmin) {
    const { error } = await supabaseAdmin.from("disc_seo_articles").delete().or(`id.eq.${clean},slug.eq.${clean}`);
    if (!error) return true;
  }
  const list = readJson(LOCAL_ARTICLES, []);
  const next = list.filter((a) => a.id !== clean && a.slug !== clean);
  writeJson(LOCAL_ARTICLES, next);
  return next.length !== list.length;
}

// SEO Agent State
export async function getSeoAgentState() {
  const def = { topicQueue: [], runHistory: [], lastRunAt: null };
  if (supabaseAdmin) {
    const { data } = await supabaseAdmin.from("disc_seo_agent_state").select("state_json").eq("id", "default").maybeSingle();
    if (data?.state_json) return { storage: "supabase-cloud", state: { ...def, ...data.state_json } };
  }
  return { storage: "local-file", state: { ...def, ...readJson(LOCAL_AGENT, {}) } };
}

export async function saveSeoAgentState(state) {
  if (supabaseAdmin) {
    await supabaseAdmin.from("disc_seo_agent_state").upsert({ id: "default", state_json: state, updated_at: new Date().toISOString() });
    return { storage: "supabase-cloud" };
  }
  writeJson(LOCAL_AGENT, state);
  return { storage: "local-file" };
}

// Support Messages
export async function saveSupportMessage({ category = "general", name = "", email = "", message = "" }) {
  const record = {
    category: String(category || "general").slice(0, 40),
    name: String(name || "").slice(0, 120),
    email: String(email || "").slice(0, 180),
    message: String(message || "").slice(0, 3000),
    status: "open"
  };
  if (supabaseAdmin) {
    const { data, error } = await supabaseAdmin.from("disc_support_messages").insert(record).select("*").single();
    if (!error && data) return { storage: "supabase-cloud", record: data };
  }
  const list = readJson(LOCAL_SUPPORT, []);
  const item = { id: `sup-${Date.now().toString(36)}`, ...record, created_at: new Date().toISOString() };
  list.unshift(item);
  writeJson(LOCAL_SUPPORT, list.slice(0, 200));
  return { storage: "local-file", record: item };
}

export async function listSupportMessages(limit = 100) {
  if (supabaseAdmin) {
    const { data, error } = await supabaseAdmin.from("disc_support_messages").select("*").order("created_at", { ascending: false }).limit(limit);
    if (!error && data) return data;
  }
  return readJson(LOCAL_SUPPORT, []).slice(0, limit);
}

export async function updateSupportMessageStatus(id, status = "resolved") {
  if (supabaseAdmin) {
    const { error } = await supabaseAdmin.from("disc_support_messages").update({ status }).eq("id", id);
    if (!error) return true;
  }
  const list = readJson(LOCAL_SUPPORT, []);
  const row = list.find((m) => m.id === id);
  if (row) { row.status = status; writeJson(LOCAL_SUPPORT, list); return true; }
  return false;
}

// Single-Use Gift / Promo Codes (Stored in Supabase `disc_seo_agent_state` row `promo_codes_v1` — zero extra SQL needed!)
const PROMO_ROW_ID = "promo_codes_v1";
const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // Excludes confusing 0/O/1/I

function makeRandomPromoCode(prefix = "HG") {
  const bytes = crypto.randomBytes(8);
  let s = "";
  for (let i = 0; i < 8; i++) s += CODE_CHARS[bytes[i] % CODE_CHARS.length];
  const cleanPrefix = String(prefix || "HG").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6) || "HG";
  return `${cleanPrefix}-${s.slice(0, 4)}-${s.slice(4, 8)}`;
}

async function readPromoStore() {
  if (supabaseAdmin) {
    const { data } = await supabaseAdmin.from("disc_seo_agent_state").select("state_json").eq("id", PROMO_ROW_ID).maybeSingle();
    if (data?.state_json && Array.isArray(data.state_json.codes)) {
      return data.state_json.codes;
    }
    return [];
  }
  return readJson(LOCAL_PROMOS, []);
}

async function writePromoStore(codes) {
  if (supabaseAdmin) {
    const { error } = await supabaseAdmin
      .from("disc_seo_agent_state")
      .upsert({ id: PROMO_ROW_ID, state_json: { codes }, updated_at: new Date().toISOString() });
    if (error) throw new Error(error.message);
    return;
  }
  writeJson(LOCAL_PROMOS, codes);
}

export async function listPromoCodes() {
  return await readPromoStore();
}

export async function generatePromoCodes({ count = 50, credits = 1, label = "Relatives", prefix = "HG" } = {}) {
  const safeCount = Math.max(1, Math.min(200, Math.floor(Number(count) || 50)));
  const safeCredits = Math.max(1, Math.min(20, Math.floor(Number(credits) || 1)));
  const cleanLabel = String(label || "Gift Batch").trim().slice(0, 60);
  const existing = await readPromoStore();
  const seen = new Set(existing.map((c) => c.code));
  const created = [];
  const now = new Date().toISOString();

  while (created.length < safeCount) {
    const code = makeRandomPromoCode(prefix);
    if (seen.has(code)) continue;
    seen.add(code);
    created.push({
      code,
      credits: safeCredits,
      label: cleanLabel,
      used: false,
      usedByEmail: null,
      usedByUserId: null,
      usedAt: null,
      createdAt: now
    });
  }

  const next = [...created, ...existing];
  await writePromoStore(next);
  return created;
}

export async function redeemPromoCode({ user, code }) {
  if (!user?.id) throw new Error("Sign in with Google first to redeem a gift code.");
  const normalized = String(code || "").trim().toUpperCase();
  if (!normalized) throw new Error("Please enter your gift code.");

  const codes = await readPromoStore();
  const item = codes.find((c) => c.code === normalized);
  if (!item) throw new Error("Invalid gift code. Please check the letters and try again.");
  if (item.used) throw new Error("This single-use gift code has already been redeemed.");

  item.used = true;
  item.usedByEmail = user.email || "";
  item.usedByUserId = user.id;
  item.usedAt = new Date().toISOString();
  await writePromoStore(codes);

  const bal = await grantUserCredits(user, item.credits || 1);
  return { ok: true, code: item.code, creditsGranted: item.credits || 1, ...bal };
}

export async function getPromoCode(code) {
  const normalized = String(code || "").trim().toUpperCase();
  if (!normalized) return null;
  const codes = await readPromoStore();
  return codes.find((c) => c.code === normalized) || null;
}

export async function markPromoCodeSent({ code, sentTo, recipientName = "" }) {
  const normalized = String(code || "").trim().toUpperCase();
  const codes = await readPromoStore();
  const item = codes.find((c) => c.code === normalized);
  if (!item) throw new Error("Gift code not found.");
  item.sentTo = String(sentTo || "").trim();
  if (recipientName) item.recipientName = String(recipientName).trim().slice(0, 80);
  item.sentAt = new Date().toISOString();
  await writePromoStore(codes);
  return item;
}

export async function deletePromoCode(code) {
  const normalized = String(code || "").trim().toUpperCase();
  const codes = await readPromoStore();
  const next = codes.filter((c) => c.code !== normalized);
  if (next.length === codes.length) return false;
  await writePromoStore(next);
  return true;
}

// ============================================================
// Verified Reader Reviews & AI Consensus Store (stored in disc_seo_agent_state -> ZERO extra SQL!)
// ============================================================
const REVIEWS_ROW_ID = "reviews_v1";

export async function getReviewsStore() {
  const def = { reviews: [], summary: { count: 0, avgRating: 0, avgAccuracy: 0, accuracyPct: 0, summaryAr: "", summaryEn: "", topThemesAr: [], topThemesEn: [] } };
  if (supabaseAdmin) {
    const { data } = await supabaseAdmin.from("disc_seo_agent_state").select("state_json").eq("id", REVIEWS_ROW_ID).maybeSingle();
    if (data?.state_json && Array.isArray(data.state_json.reviews)) {
      return { ...def, ...data.state_json };
    }
    return def;
  }
  const loc = readJson(LOCAL_REVIEWS, def);
  return { ...def, ...loc };
}

export async function saveReviewsStore(store) {
  if (supabaseAdmin) {
    const { error } = await supabaseAdmin
      .from("disc_seo_agent_state")
      .upsert({ id: REVIEWS_ROW_ID, state_json: store, updated_at: new Date().toISOString() });
    if (error) throw new Error(error.message);
    return;
  }
  writeJson(LOCAL_REVIEWS, store);
}

export async function getCachedSampleReport(lang = "ar") {
  const rowId = `sample_nasser_${lang === "en" ? "en" : "ar"}_v1`;
  if (supabaseAdmin) {
    const { data } = await supabaseAdmin.from("disc_seo_agent_state").select("state_json").eq("id", rowId).maybeSingle();
    if (data?.state_json?.report) return data.state_json.report;
  }
  const loc = readJson(LOCAL_SAMPLES, {});
  return loc[rowId] || null;
}

export async function saveCachedSampleReport(lang = "ar", report) {
  const rowId = `sample_nasser_${lang === "en" ? "en" : "ar"}_v1`;
  if (supabaseAdmin) {
    await supabaseAdmin
      .from("disc_seo_agent_state")
      .upsert({ id: rowId, state_json: { report, savedAt: new Date().toISOString() }, updated_at: new Date().toISOString() });
    return;
  }
  const loc = readJson(LOCAL_SAMPLES, {});
  loc[rowId] = report;
  writeJson(LOCAL_SAMPLES, loc);
}
