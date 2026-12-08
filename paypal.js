/**
 * HotGraphic DISC — PayPal REST API v2 Universal Point Packs (Live / Sandbox)
 * Default packs: 1 Point ($2.50), 5 Points ($9.00 — Save 28%), 12 Points ($18.00 — Save 40%)
 */

const PAYPAL_CLIENT_ID = process.env.PAYPAL_CLIENT_ID?.trim() || "";
const PAYPAL_CLIENT_SECRET = process.env.PAYPAL_CLIENT_SECRET?.trim() || "";
const PAYPAL_MODE = (process.env.PAYPAL_MODE || "live").toLowerCase() === "sandbox" ? "sandbox" : "live";
const BASE_URL = PAYPAL_MODE === "sandbox" ? "https://api-m.sandbox.paypal.com" : "https://api-m.paypal.com";

export function isPayPalConfigured() {
  return Boolean(PAYPAL_CLIENT_ID && PAYPAL_CLIENT_SECRET);
}

export function getCreditPacks() {
  const singleUsd = Number(process.env.PAYPAL_PRICE_USD || "2.50") || 2.50;
  return [
    { id: "pack_1",  credits: 1,  priceUsd: singleUsd.toFixed(2), labelEn: "1 Point",  labelAr: "نقطة واحدة", badgeEn: "",          badgeAr: "" },
    { id: "pack_5",  credits: 5,  priceUsd: "9.00",               labelEn: "5 Points", labelAr: "5 نقاط",     badgeEn: "Save 28%",  badgeAr: "وفر 28%" },
    { id: "pack_12", credits: 12, priceUsd: "18.00",              labelEn: "12 Points",labelAr: "12 نقطة",    badgeEn: "Best Value",badgeAr: "الأكثر توفيراً" }
  ];
}

export function getPackById(packId) {
  return getCreditPacks().find((p) => p.id === packId) || getCreditPacks()[0];
}

export function getPublicPayPalConfig() {
  return {
    enabled: isPayPalConfigured(),
    clientId: PAYPAL_CLIENT_ID,
    mode: PAYPAL_MODE,
    currency: "USD",
    packs: getCreditPacks()
  };
}

async function getAccessToken() {
  const auth = Buffer.from(`${PAYPAL_CLIENT_ID}:${PAYPAL_CLIENT_SECRET}`).toString("base64");
  const res = await fetch(`${BASE_URL}/v1/oauth2/token`, {
    method: "POST",
    headers: { Authorization: `Basic ${auth}`, "Content-Type": "application/x-www-form-urlencoded" },
    body: "grant_type=client_credentials"
  });
  const data = await res.json();
  if (!res.ok || !data.access_token) throw new Error(data.error_description || "PayPal auth failed");
  return data.access_token;
}

export async function createPayPalOrder({ packId = "pack_1", userId = "" } = {}) {
  const pack = getPackById(packId);
  const token = await getAccessToken();
  const res = await fetch(`${BASE_URL}/v2/checkout/orders`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      intent: "CAPTURE",
      purchase_units: [{
        custom_id: `${pack.id}|${userId}`,
        description: `HotGraphic DISC — ${pack.labelEn} (${pack.credits} Report/Match Credits)`,
        amount: { currency_code: "USD", value: pack.priceUsd }
      }]
    })
  });
  const data = await res.json();
  if (!res.ok || !data.id) throw new Error(data.message || "PayPal create order failed");
  return { id: data.id, pack };
}

export async function capturePayPalOrder(orderId) {
  const token = await getAccessToken();
  const res = await fetch(`${BASE_URL}/v2/checkout/orders/${encodeURIComponent(orderId)}/capture`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }
  });
  const data = await res.json();
  if (!res.ok || data.status !== "COMPLETED") {
    throw new Error(data.message || `PayPal capture not completed (${data.status || res.status})`);
  }
  const unit = data.purchase_units?.[0];
  const cap = unit?.payments?.captures?.[0];
  const paidUsd = Number(cap?.amount?.value || unit?.amount?.value || 0);
  const customId = String(cap?.custom_id || unit?.custom_id || "");
  const packId = customId.split("|")[0] || "pack_1";
  // Verify credits from actual captured amount so client cannot tamper
  const matched = getCreditPacks().find((p) => Math.abs(Number(p.priceUsd) - paidUsd) < 0.05) || getPackById(packId);
  return {
    orderId: data.id,
    packId: matched.id,
    creditsGranted: matched.credits,
    amountUsd: paidUsd
  };
}
