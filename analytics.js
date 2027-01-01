/**
 * HotGraphic DISC — Owner Analytics & Usage Tracker (`disc_usage_logs` + local fallback)
 * Supports time-range filtering (24h, 7d, 30d, all), timeline buckets, and DISC style distribution.
 */

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { supabaseAdmin } from "./db.js";

const __dir = path.dirname(fileURLToPath(import.meta.url));
const LOCAL_LOG = path.join(__dir, "data", "disc_usage_logs.json");

function appendLocal(row) {
  try {
    fs.mkdirSync(path.dirname(LOCAL_LOG), { recursive: true });
    const list = fs.existsSync(LOCAL_LOG) ? JSON.parse(fs.readFileSync(LOCAL_LOG, "utf8")) : [];
    list.unshift({ ...row, created_at: new Date().toISOString() });
    fs.writeFileSync(LOCAL_LOG, JSON.stringify(list.slice(0, 5000), null, 2));
  } catch {}
}

async function logEvent(eventType, { mode = "", styleCode = "", language = "ar", revenueUsd = 0, user = null, meta = {} } = {}) {
  const row = {
    event_type: eventType,
    mode,
    style_code: styleCode,
    language,
    revenue_usd: Number(revenueUsd) || 0,
    user_email: user?.email || "",
    meta
  };
  if (supabaseAdmin) {
    supabaseAdmin.from("disc_usage_logs").insert(row).then(() => {}).catch(() => {});
  } else {
    appendLocal(row);
  }
}

export function trackVisit(req, referrer = "", user = null) {
  logEvent("visit", { mode: "web", user, meta: { referrer: String(referrer || "").slice(0, 200) } });
}

export function trackReport({ mode = "credit", styleCode = "", language = "ar", revenueUsd = 0, user = null } = {}) {
  logEvent("report", { mode, styleCode, language, revenueUsd, user });
}

export function trackChat({ mode = "credit", language = "ar", revenueUsd = 0, user = null } = {}) {
  logEvent("chat", { mode, language, revenueUsd, user });
}

export function trackPayment({ provider = "paypal", revenueUsd = 0, credits = 1, user = null } = {}) {
  logEvent("payment", { mode: provider, revenueUsd, user, meta: { credits } });
}

export function trackError({ category = "http_5xx", route = "", message = "", user = null, meta = {} } = {}) {
  logEvent("error", {
    mode: String(category || "error").slice(0, 40),
    styleCode: String(route || "").slice(0, 64),
    user,
    meta: { ...meta, message: String(message || "Unknown error").slice(0, 300) }
  });
}

export function trackAgentDiscovery(req, { endpoint = "", status = 200, details = "" } = {}) {
  const ua = String(req?.headers?.["user-agent"] || "").slice(0, 80);
  logEvent("agent_discovery", {
    mode: status === 402 ? "x402_challenge" : "agent_probe",
    styleCode: String(endpoint || "").slice(0, 64),
    meta: { status, ua, details: String(details || "").slice(0, 140) }
  });
}

function pad2(n) {
  return String(n).padStart(2, "0");
}

function toKsaDate(ts) {
  // Shift +3h so buckets align with Saudi Arabia (UTC+3) wall-clock days/hours
  return new Date(ts + 3 * 3600 * 1000);
}

function dayKeyKsa(ts) {
  const d = toKsaDate(ts);
  return `${d.getUTCFullYear()}-${pad2(d.getUTCMonth() + 1)}-${pad2(d.getUTCDate())}`;
}

function hourKeyKsa(ts) {
  const d = toKsaDate(ts);
  return `${dayKeyKsa(ts)} ${pad2(d.getUTCHours())}:00`;
}

export async function getAnalyticsSummary({ range = "7d", from = "", to = "" } = {}) {
  const cleanRange = ["1h", "24h", "7d", "30d", "90d", "all", "custom"].includes(String(range)) ? String(range) : "7d";
  const now = Date.now();
  let cutoffMs = null;
  let untilMs = null;
  if (cleanRange === "custom" && (from || to)) {
    const s = from ? new Date(`${from}T00:00:00.000Z`).getTime() : null;
    const e = to ? new Date(`${to}T23:59:59.999Z`).getTime() : null;
    if (Number.isFinite(s)) cutoffMs = s;
    if (Number.isFinite(e)) untilMs = e;
  } else if (cleanRange === "1h") cutoffMs = now - 3600 * 1000;
  else if (cleanRange === "24h") cutoffMs = now - 24 * 3600 * 1000;
  else if (cleanRange === "7d") cutoffMs = now - 7 * 24 * 3600 * 1000;
  else if (cleanRange === "30d") cutoffMs = now - 30 * 24 * 3600 * 1000;
  else if (cleanRange === "90d") cutoffMs = now - 90 * 24 * 3600 * 1000;

  const cutoffIso = cutoffMs ? new Date(cutoffMs).toISOString() : null;
  const untilIso = untilMs ? new Date(untilMs).toISOString() : null;
  const cutoff24h = now - 24 * 3600 * 1000;
  const cutoff24hIso = new Date(cutoff24h).toISOString();

  let rows = [];
  let pulseRows = [];
  if (supabaseAdmin) {
    let q = supabaseAdmin.from("disc_usage_logs").select("*").order("created_at", { ascending: false }).limit(5000);
    if (cutoffIso) q = q.gte("created_at", cutoffIso);
    if (untilIso) q = q.lte("created_at", untilIso);
    const pq = supabaseAdmin.from("disc_usage_logs").select("event_type,mode,style_code,meta,created_at").gte("created_at", cutoff24hIso).order("created_at", { ascending: false }).limit(2000);
    const [{ data }, { data: pData }] = await Promise.all([q, pq]);
    rows = data || [];
    pulseRows = pData || [];
  } else if (fs.existsSync(LOCAL_LOG)) {
    try {
      const all = JSON.parse(fs.readFileSync(LOCAL_LOG, "utf8"));
      rows = all.filter((r) => {
        const ts = new Date(r.created_at || 0).getTime();
        if (cutoffMs && ts < cutoffMs) return false;
        if (untilMs && ts > untilMs) return false;
        return true;
      });
      pulseRows = all.filter((r) => new Date(r.created_at || 0).getTime() >= cutoff24h);
    } catch {}
  }

  let visits = 0, reports = 0, chats = 0, revenueUsd = 0;
  let humanUsd = 0, agentUsd = 0, agentProbes = 0, x402Challenges = 0, agentPaidCalls = 0;
  const styleCounts = {};
  const discPrimaryCounts = { D: 0, I: 0, S: 0, C: 0 };
  const alertsByCat = {};
  const recentAlerts = [];
  const pulse24h = { visits: 0, reports: 0, agentProbes: 0 };

  for (const pr of pulseRows) {
    if (pr.event_type === "visit") pulse24h.visits++;
    else if (pr.event_type === "report") pulse24h.reports++;
    else if (pr.event_type === "agent_discovery") pulse24h.agentProbes++;
    else if (pr.event_type === "error") {
      const cat = String(pr.mode || "error");
      alertsByCat[cat] = (alertsByCat[cat] || 0) + 1;
      if (recentAlerts.length < 8) {
        recentAlerts.push({ at: pr.created_at, category: cat, route: pr.style_code || "", message: pr.meta?.message || "Unknown error" });
      }
    }
  }

  const buckets = new Map();
  if (cleanRange === "24h" || cleanRange === "1h") {
    const hrs = cleanRange === "1h" ? 2 : 24;
    for (let i = hrs - 1; i >= 0; i--) {
      const ts = now - i * 3600 * 1000;
      const k = hourKeyKsa(ts);
      const d = toKsaDate(ts);
      buckets.set(k, { key: k, label: `${pad2(d.getUTCHours())}:00`, visits: 0, reports: 0, chats: 0, revenueUsd: 0 });
    }
  } else if (cleanRange === "7d" || cleanRange === "30d" || cleanRange === "90d") {
    const days = cleanRange === "7d" ? 7 : cleanRange === "30d" ? 30 : 90;
    for (let i = days - 1; i >= 0; i--) {
      const ts = now - i * 24 * 3600 * 1000;
      const k = dayKeyKsa(ts);
      buckets.set(k, { key: k, label: k.slice(5), visits: 0, reports: 0, chats: 0, revenueUsd: 0 });
    }
  }

  for (const r of rows) {
    const ts = new Date(r.created_at || now).getTime();
    const bKey = (cleanRange === "24h" || cleanRange === "1h") ? hourKeyKsa(ts) : dayKeyKsa(ts);
    if (!buckets.has(bKey) && (cleanRange === "all" || cleanRange === "custom")) {
      buckets.set(bKey, { key: bKey, label: bKey.slice(5), visits: 0, reports: 0, chats: 0, revenueUsd: 0 });
    }
    const b = buckets.get(bKey);

    if (r.event_type === "visit") {
      visits++;
      if (b) b.visits++;
    } else if (r.event_type === "agent_discovery") {
      if (r.mode === "x402_challenge") x402Challenges++;
      else agentProbes++;
    } else if (r.event_type === "report") {
      reports++;
      if (b) b.reports++;
      const sc = String(r.style_code || "").trim();
      if (sc) {
        styleCounts[sc] = (styleCounts[sc] || 0) + 1;
        const m = sc.match(/^([DISC])/i);
        if (m) discPrimaryCounts[m[1].toUpperCase()]++;
      }
    } else if (r.event_type === "chat") {
      chats++;
      if (b) b.chats++;
    }

    const rev = Number(r.revenue_usd || 0);
    if (rev > 0) {
      const isAgent = String(r.mode || "").startsWith("x402");
      revenueUsd += rev;
      if (isAgent) { agentUsd += rev; agentPaidCalls++; }
      else humanUsd += rev;
      if (b) b.revenueUsd = Number((b.revenueUsd + rev).toFixed(2));
    }
  }

  let timeline = Array.from(buckets.values());
  if (cleanRange === "all" || cleanRange === "custom") {
    timeline.sort((a, b) => a.key.localeCompare(b.key));
    if (timeline.length > 60) timeline = timeline.slice(-60);
    if (timeline.length === 0) {
      const k = dayKeyKsa(now);
      timeline = [{ key: k, label: k.slice(5), visits: 0, reports: 0, chats: 0, revenueUsd: 0 }];
    }
  }

  return {
    range: cleanRange,
    storage: supabaseAdmin ? "supabase" : "local",
    totals: { visits, reports, chats, revenueUsd: Number(revenueUsd.toFixed(2)) },
    revenueSplit: { humanUsd: Number(humanUsd.toFixed(2)), agentUsd: Number(agentUsd.toFixed(2)) },
    agentFunnel: { probes: agentProbes, x402Challenges, paidCalls: agentPaidCalls },
    pulse24h,
    alerts24h: {
      count: Object.values(alertsByCat).reduce((a, b) => a + b, 0),
      byCategory: alertsByCat,
      recent: recentAlerts
    },
    timeline,
    discPrimaryCounts,
    topStyles: Object.entries(styleCounts).sort((a, b) => b[1] - a[1]).slice(0, 10),
    recent: rows.slice(0, 120)
  };
}

function csvCellSafe(v) {
  let s = String(v ?? "").replace(/\r?\n/g, " ");
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return `"${s.replace(/"/g, '""')}"`;
}

export async function getDiscLogsCsv({ range = "all", from = "", to = "" } = {}) {
  const summary = await getAnalyticsSummary({ range, from, to });
  const header = ["created_at", "event_type", "mode", "user_email", "style_or_endpoint", "language", "revenue_usd", "details"];
  const rows = (summary.recent || []).map((r) => {
    const details = r.meta?.details || r.meta?.message || r.meta?.referrer || r.meta?.ua || "";
    return [
      r.created_at || "",
      r.event_type || "",
      r.mode || "",
      r.user_email || "",
      r.style_code || "",
      r.language || "",
      r.revenue_usd || 0,
      details
    ].map(csvCellSafe).join(",");
  });
  return "\uFEFF" + [header.join(","), ...rows].join("\n");
}

export async function resetDiscLogs() {
  if (supabaseAdmin) {
    await supabaseAdmin.from("disc_usage_logs").delete().neq("event_type", "__never__");
  }
  try {
    if (fs.existsSync(LOCAL_LOG)) fs.writeFileSync(LOCAL_LOG, "[]", "utf8");
  } catch {}
  return { ok: true };
}
