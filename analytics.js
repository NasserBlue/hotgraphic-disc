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

export async function getAnalyticsSummary({ range = "7d" } = {}) {
  const cleanRange = ["24h", "7d", "30d", "all"].includes(String(range)) ? String(range) : "7d";
  const now = Date.now();
  const rangeMs =
    cleanRange === "24h"
      ? 24 * 3600 * 1000
      : cleanRange === "7d"
        ? 7 * 24 * 3600 * 1000
        : cleanRange === "30d"
          ? 30 * 24 * 3600 * 1000
          : null;
  const cutoffIso = rangeMs ? new Date(now - rangeMs).toISOString() : null;

  let rows = [];
  if (supabaseAdmin) {
    let q = supabaseAdmin.from("disc_usage_logs").select("*").order("created_at", { ascending: false }).limit(5000);
    if (cutoffIso) q = q.gte("created_at", cutoffIso);
    const { data } = await q;
    rows = data || [];
  } else if (fs.existsSync(LOCAL_LOG)) {
    try {
      const all = JSON.parse(fs.readFileSync(LOCAL_LOG, "utf8"));
      rows = cutoffIso ? all.filter((r) => new Date(r.created_at).getTime() >= now - rangeMs) : all;
    } catch {}
  }

  let visits = 0, reports = 0, chats = 0, revenueUsd = 0;
  const styleCounts = {};
  const discPrimaryCounts = { D: 0, I: 0, S: 0, C: 0 };
  const cutoff24h = now - 24 * 3600 * 1000;
  const alertsByCat = {};
  const recentAlerts = [];

  // Pre-build contiguous timeline buckets so charts have smooth, gap-free X-axes
  const buckets = new Map();
  if (cleanRange === "24h") {
    for (let i = 23; i >= 0; i--) {
      const ts = now - i * 3600 * 1000;
      const k = hourKeyKsa(ts);
      const d = toKsaDate(ts);
      buckets.set(k, { key: k, label: `${pad2(d.getUTCHours())}:00`, visits: 0, reports: 0, chats: 0, revenueUsd: 0 });
    }
  } else if (cleanRange === "7d" || cleanRange === "30d") {
    const days = cleanRange === "7d" ? 7 : 30;
    for (let i = days - 1; i >= 0; i--) {
      const ts = now - i * 24 * 3600 * 1000;
      const k = dayKeyKsa(ts);
      buckets.set(k, { key: k, label: k.slice(5), visits: 0, reports: 0, chats: 0, revenueUsd: 0 });
    }
  }

  for (const r of rows) {
    const ts = new Date(r.created_at || now).getTime();
    const bKey = cleanRange === "24h" ? hourKeyKsa(ts) : dayKeyKsa(ts);
    if (!buckets.has(bKey) && cleanRange === "all") {
      buckets.set(bKey, { key: bKey, label: bKey.slice(5), visits: 0, reports: 0, chats: 0, revenueUsd: 0 });
    }
    const b = buckets.get(bKey);

    if (r.event_type === "visit") {
      visits++;
      if (b) b.visits++;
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
    } else if (r.event_type === "error" && ts >= cutoff24h) {
      const cat = String(r.mode || "error");
      alertsByCat[cat] = (alertsByCat[cat] || 0) + 1;
      if (recentAlerts.length < 8) {
        recentAlerts.push({
          at: r.created_at,
          category: cat,
          route: r.style_code || "",
          message: r.meta?.message || "Unknown error"
        });
      }
    }

    const rev = Number(r.revenue_usd || 0);
    if (rev > 0) {
      revenueUsd += rev;
      if (b) b.revenueUsd = Number((b.revenueUsd + rev).toFixed(2));
    }
  }

  let timeline = Array.from(buckets.values());
  if (cleanRange === "all") {
    timeline.sort((a, b) => a.key.localeCompare(b.key));
    if (timeline.length > 60) timeline = timeline.slice(-60);
    if (timeline.length === 0) {
      const k = dayKeyKsa(now);
      timeline = [{ key: k, label: k.slice(5), visits: 0, reports: 0, chats: 0, revenueUsd: 0 }];
    }
  }

  return {
    range: cleanRange,
    totals: { visits, reports, chats, revenueUsd: Number(revenueUsd.toFixed(2)) },
    alerts24h: {
      count: Object.values(alertsByCat).reduce((a, b) => a + b, 0),
      byCategory: alertsByCat,
      recent: recentAlerts
    },
    timeline,
    discPrimaryCounts,
    topStyles: Object.entries(styleCounts).sort((a, b) => b[1] - a[1]).slice(0, 10),
    recent: rows.slice(0, 30)
  };
}
