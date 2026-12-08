/**
 * HotGraphic DISC — Owner Analytics & Usage Tracker (`disc_usage_logs` + local fallback)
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
    fs.writeFileSync(LOCAL_LOG, JSON.stringify(list.slice(0, 2000), null, 2));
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

export async function getAnalyticsSummary() {
  let rows = [];
  if (supabaseAdmin) {
    const { data } = await supabaseAdmin.from("disc_usage_logs").select("*").order("created_at", { ascending: false }).limit(2000);
    rows = data || [];
  } else if (fs.existsSync(LOCAL_LOG)) {
    try { rows = JSON.parse(fs.readFileSync(LOCAL_LOG, "utf8")); } catch {}
  }

  let visits = 0, reports = 0, chats = 0, revenueUsd = 0;
  const styleCounts = {};
  for (const r of rows) {
    if (r.event_type === "visit") visits++;
    if (r.event_type === "report") {
      reports++;
      if (r.style_code) styleCounts[r.style_code] = (styleCounts[r.style_code] || 0) + 1;
    }
    if (r.event_type === "chat") chats++;
    revenueUsd += Number(r.revenue_usd || 0);
  }
  return {
    totals: { visits, reports, chats, revenueUsd: Number(revenueUsd.toFixed(2)) },
    topStyles: Object.entries(styleCounts).sort((a, b) => b[1] - a[1]).slice(0, 8),
    recent: rows.slice(0, 30)
  };
}
