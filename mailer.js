/**
 * HotGraphic DISC — Automatic Executive PDF Report Emailer
 * Supports:
 *  1) Gmail SMTP (100% Free — 500 emails/day using HotGraphic.KSA@gmail.com + Gmail App Password: SMTP_USER & SMTP_PASS)
 *  2) Resend REST API (Optional — 3,000 free emails/month via RESEND_API_KEY)
 * Runs asynchronously in the background so users see their report instantly without waiting!
 */

import nodemailer from "nodemailer";
import { generateExecutivePdfBuffer } from "./disc-pdf.js";
import { trackError } from "./analytics.js";

function esc(s) {
  return String(s || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function isMailerConfigured() {
  const hasZepto = Boolean(process.env.ZEPTOMAIL_TOKEN?.trim());
  const hasBrevo = Boolean(process.env.BREVO_API_KEY?.trim());
  const hasResend = Boolean(process.env.RESEND_API_KEY?.trim());
  const hasSmtp = Boolean(process.env.SMTP_USER?.trim() && process.env.SMTP_PASS?.trim());
  return hasZepto || hasBrevo || hasResend || hasSmtp;
}

function getFromAddress() {
  const addr = process.env.EMAIL_FROM?.trim() || process.env.SMTP_USER?.trim() || "HotGraphic.KSA@gmail.com";
  return addr.includes("<") ? addr : `HotGraphic DISC <${addr}>`;
}

function buildEmailContent(report) {
  const isMatch = report.reportType === "disc-match";
  const ar = (report.person?.language || report.language || "ar") !== "en";

  if (isMatch) {
    const aName = report.personA?.full_name || "Person A";
    const bName = report.personB?.full_name || "Person B";
    const pairCode = `${report.personA?.pattern || "A"} + ${report.personB?.pattern || "B"}`;
    const subject = ar
      ? `تقرير توافق DISC التنفيذي: ${aName} و ${bName} (${pairCode}) — HotGraphic DISC`
      : `Your Executive DISC Match Guide: ${aName} & ${bName} (${pairCode}) — HotGraphic DISC`;
    const filename = `HotGraphic-DISC-Match-${report.personA?.pattern || "A"}-${report.personB?.pattern || "B"}.pdf`;
    const html = `
      <div dir="${ar ? "rtl" : "ltr"}" style="font-family:'Janna LT','Basic Sans',Tajawal,Segoe UI,Arial,sans-serif;max-width:600px;margin:0 auto;color:#393747;line-height:1.7;">
        <div style="background:#393747;color:#FFFFFF;padding:22px 24px;border-radius:12px 12px 0 0;">
          <strong style="font-size:18px;">HotGraphic DISC</strong>
          <div style="font-size:13px;color:#D1D1D1;margin-top:4px;">${ar ? "دليل التوافق السلوكي بين شخصين" : "Two-Person DISC Compatibility Guide"}</div>
        </div>
        <div style="background:#FFFFFF;border:1px solid #D1D1D1;border-top:none;padding:24px;border-radius:0 0 12px 12px;">
          <h2 style="margin:0 0 8px;color:#393747;">${esc(aName)} &amp; ${esc(bName)} (${esc(pairCode)})</h2>
          <p style="margin:0 0 12px;color:#737373;">${esc(report.guide?.synergyOverview || "")}</p>
          <p style="margin:0 0 16px;">${ar ? "📎 تجد مرفقاً بهذه الرسالة نسخة <strong>PDF تنفيذية جاهزة</strong> لحفظها أو طباعتها أو مشاركتها." : "📎 Attached is your ready-made <strong>Executive PDF Guide</strong> to save, print, or share."}</p>
          <a href="https://disc.hotgraphicksa.com" style="display:inline-block;background:#F26F24;color:#FFFFFF;text-decoration:none;font-weight:800;padding:11px 22px;border-radius:8px;">${ar ? "العودة إلى منصة HotGraphic DISC" : "Open HotGraphic DISC"}</a>
          <p style="margin:18px 0 0;font-size:12px;color:#737373;">HotGraphic DISC · disc.hotgraphicksa.com · HotGraphic.KSA@gmail.com</p>
        </div>
      </div>`;
    return { subject, filename, html };
  }

  const name = report.person?.full_name || "Member";
  const code = report.scoring?.combinedCode || "DISC";
  const arch = ar ? report.scoring?.archetype?.ar : report.scoring?.archetype?.en;
  const subject = ar
    ? `تقريرك التنفيذي المعتمد DISC Self — ${name} (${code}) | HotGraphic DISC`
    : `Your Executive DISC Self Report — ${name} (${code}) | HotGraphic DISC`;
  const filename = `HotGraphic-DISC-${code.replace(/[^a-zA-Z0-9_-]/g, "-")}.pdf`;
  const html = `
    <div dir="${ar ? "rtl" : "ltr"}" style="font-family:'Janna LT','Basic Sans',Tajawal,Segoe UI,Arial,sans-serif;max-width:600px;margin:0 auto;color:#393747;line-height:1.7;">
      <div style="background:#393747;color:#FFFFFF;padding:22px 24px;border-radius:12px 12px 0 0;">
        <strong style="font-size:18px;">HotGraphic DISC</strong>
        <div style="font-size:13px;color:#D1D1D1;margin-top:4px;">${ar ? "التقرير التنفيذي المعتمد لتحليل الأنماط السلوكية" : "Certified Executive Behavioral Styles Profile"}</div>
      </div>
      <div style="background:#FFFFFF;border:1px solid #D1D1D1;border-top:none;padding:24px;border-radius:0 0 12px 12px;">
        <h2 style="margin:0 0 8px;color:#393747;">${ar ? `مرحباً ${esc(name)} 👋` : `Hello ${esc(name)} 👋`}</h2>
        <p style="margin:0 0 10px;">
          ${ar
            ? `شكراً لإتمامك تقييم <strong>DISC</strong> عبر منصة <strong>HotGraphic DISC</strong>. نمطك السلوكي المعتمد هو: <strong style="color:#F26F24;">${esc(code)} — ${esc(arch)}</strong>.`
            : `Thank you for completing your executive <strong>DISC</strong> evaluation on <strong>HotGraphic DISC</strong>. Your behavioral profile is <strong style="color:#F26F24;">${esc(code)} — ${esc(arch)}</strong>.`}
        </p>
        <p style="margin:0 0 12px;color:#737373;">${esc(report.narrative?.executiveSummary || "")}</p>
        <p style="margin:0 0 16px;">${ar ? "📎 تجد مرفقاً بهذه الرسالة <strong>تقريرك الكامل بصيغة PDF</strong> (شاملاً الفهرس التفاعلي، الرسوم البيانية، الميول الـ12، خطة الإنتاجية، ودفتر التمارين)." : "📎 Attached is your full <strong>Executive PDF Report</strong> (including clickable TOC, Dual Graphs, 12 Behavioral Tendencies, Productivity Playbook & Printable Workbook)."}</p>
        <a href="https://disc.hotgraphicksa.com/?tab=match" style="display:inline-block;background:#F26F24;color:#FFFFFF;text-decoration:none;font-weight:800;padding:11px 22px;border-radius:8px;">${ar ? "🤝 جرّب اختبار التوافق مع فريقك أو شريكك" : "🤝 Try 2-Person Team or Partner Match"}</a>
        <p style="margin:18px 0 0;font-size:12px;color:#737373;">HotGraphic DISC · disc.hotgraphicksa.com · HotGraphic.KSA@gmail.com</p>
      </div>
    </div>`;
  return { subject, filename, html };
}

let lastEmailStatus = null;
export function getLastEmailStatus() {
  return lastEmailStatus;
}

async function sendViaZeptoMail({ to, subject, html, filename, pdfBuffer }) {
  const rawToken = process.env.ZEPTOMAIL_TOKEN.trim();
  const authHeader = rawToken.startsWith("Zoho-enczapikey") ? rawToken : `Zoho-enczapikey ${rawToken}`;
  const senderEmail = (process.env.EMAIL_FROM?.trim() || "disc_report@hotgraphicksa.com")
    .replace(/^.*<([^>]+)>$/, "$1")
    .toLowerCase();
  const endpoint = process.env.ZEPTOMAIL_URL?.trim() || "https://api.zeptomail.com/v1.1/email";
  const body = {
    from: { address: senderEmail, name: "HotGraphic DISC" },
    to: [{ email_address: { address: to } }],
    subject,
    htmlbody: html
  };
  if (pdfBuffer) {
    body.attachments = [{ content: pdfBuffer.toString("base64"), mime_type: "application/pdf", name: filename }];
  }
  const res = await fetch(endpoint, {
    method: "POST",
    headers: {
      Authorization: authHeader,
      "Content-Type": "application/json",
      Accept: "application/json"
    },
    body: JSON.stringify(body)
  });
  const txt = await res.text();
  if (!res.ok) {
    throw new Error(`ZeptoMail HTTP ${res.status}: ${txt.slice(0, 300)}`);
  }
  return txt;
}

async function sendViaBrevo({ to, subject, html, filename, pdfBuffer }) {
  const senderEmail = (process.env.EMAIL_FROM?.trim() || process.env.SMTP_USER?.trim() || "HotGraphic.KSA@gmail.com").replace(/^.*<([^>]+)>$/, "$1");
  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      "api-key": process.env.BREVO_API_KEY.trim(),
      "Content-Type": "application/json",
      Accept: "application/json"
    },
    body: JSON.stringify({
      sender: { name: "HotGraphic DISC", email: senderEmail },
      to: [{ email: to }],
      subject,
      htmlContent: html,
      attachment: [{ name: filename, content: pdfBuffer.toString("base64") }]
    })
  });
  if (!res.ok) {
    const txt = await res.text();
    throw new Error(`Brevo HTTP ${res.status}: ${txt.slice(0, 200)}`);
  }
}

async function sendViaResend({ to, subject, html, filename, pdfBuffer }) {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY.trim()}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      from: getFromAddress(),
      to: [to],
      subject,
      html,
      attachments: [{ filename, content: pdfBuffer.toString("base64") }]
    })
  });
  if (!res.ok) {
    const txt = await res.text();
    throw new Error(`Resend HTTP ${res.status}: ${txt.slice(0, 200)}`);
  }
}

async function sendViaSmtp({ to, subject, html, filename, pdfBuffer }) {
  const host = process.env.SMTP_HOST?.trim() || "smtp.gmail.com";
  const port = Number(process.env.SMTP_PORT || 465);
  const secure = process.env.SMTP_SECURE ? process.env.SMTP_SECURE === "true" : port === 465;

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure,
    auth: {
      user: process.env.SMTP_USER.trim(),
      pass: process.env.SMTP_PASS.trim()
    }
  });

  await transporter.sendMail({
    from: getFromAddress(),
    to,
    subject,
    html,
    attachments: [{ filename, content: pdfBuffer, contentType: "application/pdf" }]
  });
}

export async function verifyMailerConnection() {
  if (!isMailerConfigured()) return { ok: false, reason: "Not configured (add ZEPTOMAIL_TOKEN, BREVO_API_KEY, or RESEND_API_KEY)" };
  if (process.env.ZEPTOMAIL_TOKEN?.trim()) {
    return {
      ok: true,
      provider: "zeptomail",
      from: (process.env.EMAIL_FROM?.trim() || "DISC_Report@HotGraphicKSA.com").replace(/^.*<([^>]+)>$/, "$1"),
      endpoint: process.env.ZEPTOMAIL_URL?.trim() || "https://api.zeptomail.com/v1.1/email"
    };
  }
  if (process.env.BREVO_API_KEY?.trim()) {
    try {
      const r = await fetch("https://api.brevo.com/v3/account", { headers: { "api-key": process.env.BREVO_API_KEY.trim() } });
      return r.ok ? { ok: true, provider: "brevo" } : { ok: false, provider: "brevo", error: `HTTP ${r.status}` };
    } catch (err) {
      return { ok: false, provider: "brevo", error: err.message };
    }
  }
  if (process.env.RESEND_API_KEY?.trim()) return { ok: true, provider: "resend" };
  const host = process.env.SMTP_HOST?.trim() || "smtp.gmail.com";
  const port = Number(process.env.SMTP_PORT || 465);
  const secure = process.env.SMTP_SECURE ? process.env.SMTP_SECURE === "true" : port === 465;
  const transporter = nodemailer.createTransport({
    host,
    port,
    secure,
    connectionTimeout: 8000,
    auth: { user: process.env.SMTP_USER.trim(), pass: process.env.SMTP_PASS.trim() }
  });
  try {
    await transporter.verify();
    return { ok: true, provider: "smtp", host, port, user: process.env.SMTP_USER.trim() };
  } catch (err) {
    return { ok: false, provider: "smtp", host, port, user: process.env.SMTP_USER.trim(), error: err.message };
  }
}

export async function sendTestEmail(to) {
  const recipient = String(to || "").trim();
  if (!recipient) throw new Error("Missing recipient email.");
  const subject = "HotGraphic DISC — Email Delivery Verification";
  const html = `<div style="font-family:'Basic Sans','Janna LT',Segoe UI,Arial,sans-serif;padding:18px;color:#393747;"><h2>HotGraphic DISC Email Connected ✔</h2><p>Automated PDF delivery from <strong>${esc((process.env.EMAIL_FROM || "disc_report@hotgraphicksa.com").toLowerCase())}</strong> is working!</p></div>`;
  if (process.env.ZEPTOMAIL_TOKEN?.trim()) {
    const resp = await sendViaZeptoMail({ to: recipient, subject, html, filename: null, pdfBuffer: null });
    lastEmailStatus = { ok: true, at: new Date().toISOString(), to: recipient, provider: "zeptomail", response: resp.slice(0, 200) };
    return lastEmailStatus;
  }
  throw new Error("ZEPTOMAIL_TOKEN is not set.");
}

export async function sendGiftInviteEmail({ to, code, credits = 1, recipientName = "", baseUrl = "https://disc.hotgraphicksa.com" }) {
  const recipient = String(to || "").trim();
  const cleanCode = String(code || "").trim().toUpperCase();
  if (!recipient || !recipient.includes("@")) throw new Error("Please enter a valid recipient email.");
  if (!cleanCode) throw new Error("Missing gift code.");
  if (!isMailerConfigured()) throw new Error("Email service is not configured.");

  const magicLink = `${String(baseUrl || "https://disc.hotgraphicksa.com").replace(/\/+$/, "")}/?code=${encodeURIComponent(cleanCode)}`;
  const greetAr = recipientName ? `مرحباً ${esc(recipientName)} 👋` : "مرحباً 👋";
  const greetEn = recipientName ? `Hello ${esc(recipientName)} 👋` : "Hello 👋";
  const subject = `🎁 هدية خاصة لك: تقرير تحليل الشخصية التنفيذي (DISC) مجاناً — HotGraphic DISC`;
  const html = `
    <div style="font-family:'Janna LT','Basic Sans',Tajawal,Segoe UI,Arial,sans-serif;max-width:600px;margin:0 auto;color:#393747;line-height:1.75;background:#F8F8F8;padding:16px;">
      <div style="background:#393747;color:#FFFFFF;padding:24px;border-radius:14px 14px 0 0;text-align:center;">
        <div style="font-size:20px;font-weight:800;letter-spacing:0.3px;">HotGraphic DISC</div>
        <div style="font-size:13px;color:#D1D1D1;margin-top:4px;">التقرير التنفيذي لتحليل الأنماط السلوكية · Executive Behavioral Profile</div>
      </div>
      <div dir="rtl" style="background:#FFFFFF;border:1px solid #D1D1D1;border-top:none;padding:26px 24px;border-radius:0 0 14px 14px;">
        <h2 style="margin:0 0 8px;color:#393747;font-size:20px;">${greetAr}</h2>
        <p style="margin:0 0 14px;color:#737373;font-size:15px;">
          يسعدنا إهداؤك <strong>تقرير تحليل الشخصية المهني والقيادي (DISC)</strong> بقيمة <strong>150 ريال سعودي مجاناً</strong> (صالح لـ ${Number(credits) || 1} تقرير تنفيذي كامل بصيغة PDF + مستشار ذكاء اصطناعي).
        </p>

        <div style="background:#FFF5EE;border:1.5px dashed #F26F24;border-radius:12px;padding:16px;text-align:center;margin:18px 0;">
          <div style="font-size:12px;color:#737373;font-weight:700;margin-bottom:4px;">كود الهدية الخاص بك (صالح لاستخدام واحد فقط)</div>
          <div style="font-family:monospace;font-size:24px;font-weight:900;letter-spacing:2px;color:#393747;">${esc(cleanCode)}</div>
        </div>

        <div style="text-align:center;margin:22px 0;">
          <a href="${esc(magicLink)}" style="display:inline-block;background:#F26F24;color:#FFFFFF;text-decoration:none;font-weight:800;font-size:16px;padding:14px 28px;border-radius:10px;">
            🎁 افتح الرابط وفعّل هديتك تلقائياً
          </a>
        </div>

        <div style="background:#F8F8F8;border:1px solid #D1D1D1;border-radius:10px;padding:14px 16px;font-size:13.5px;color:#737373;margin-bottom:18px;">
          <strong style="color:#393747;">طريقة الاستخدام السريعة:</strong><br/>
          1️⃣ اضغط على الزر البرتقالي أعلاه (الكود مدمج داخل الرابط تلقائياً).<br/>
          2️⃣ سجّل الدخول بحساب Google، وسيُضاف الرصيد المجاني فوراً.<br/>
          3️⃣ أجب عن الـ24 سؤالاً (5 دقائق) وسيصلك تقريرك الكامل PDF على بريدك الإلكتروني مباشرة.
        </div>

        <hr style="border:none;border-top:1px solid #D1D1D1;margin:18px 0;" />

        <div dir="ltr" style="font-size:13px;color:#737373;text-align:left;">
          <strong style="color:#393747;">${greetEn}</strong> You've been gifted a complimentary <strong>HotGraphic Executive DISC Report</strong> (150 SAR / $40 value).<br/>
          Use your built-in gift link: <a href="${esc(magicLink)}" style="color:#F26F24;font-weight:700;">${esc(magicLink)}</a><br/>
          Or enter single-use code <strong style="color:#393747;">${esc(cleanCode)}</strong> after signing in with Google.
        </div>

        <p style="margin:18px 0 0;font-size:11.5px;color:#737373;text-align:center;">HotGraphic DISC · disc.hotgraphicksa.com · HotGraphic.KSA@gmail.com</p>
      </div>
    </div>`;

  if (process.env.ZEPTOMAIL_TOKEN?.trim()) {
    const resp = await sendViaZeptoMail({ to: recipient, subject, html, filename: null, pdfBuffer: null });
    lastEmailStatus = { ok: true, at: new Date().toISOString(), to: recipient, type: "gift-invite", code: cleanCode, provider: "zeptomail", response: resp.slice(0, 160) };
    return { ok: true, link: magicLink, status: lastEmailStatus };
  }
  if (process.env.BREVO_API_KEY?.trim()) {
    const senderEmail = (process.env.EMAIL_FROM?.trim() || "disc_report@hotgraphicksa.com").replace(/^.*<([^>]+)>$/, "$1");
    const res = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: { "api-key": process.env.BREVO_API_KEY.trim(), "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ sender: { name: "HotGraphic DISC", email: senderEmail }, to: [{ email: recipient }], subject, htmlContent: html })
    });
    if (!res.ok) throw new Error(`Brevo HTTP ${res.status}`);
    return { ok: true, link: magicLink };
  }
  if (process.env.RESEND_API_KEY?.trim()) {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY.trim()}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: getFromAddress(), to: [recipient], subject, html })
    });
    if (!res.ok) throw new Error(`Resend HTTP ${res.status}`);
    return { ok: true, link: magicLink };
  }
  throw new Error("ZEPTOMAIL_TOKEN is not configured.");
}

/**
 * Synchronous/awaitable Executive PDF generation & email delivery (used by Admin Resend / Send to Email).
 */
export async function sendReportEmailNow({ to, report }) {
  const recipient = String(to || "").trim();
  if (!recipient || !recipient.includes("@")) throw new Error("Please enter a valid recipient email.");
  if (!isMailerConfigured()) throw new Error("Email service is not configured.");
  if (!report || typeof report !== "object") throw new Error("Missing report data.");

  const { buffer, pages } = await generateExecutivePdfBuffer(report);
  const { subject, filename, html } = buildEmailContent(report);
  if (process.env.ZEPTOMAIL_TOKEN?.trim()) {
    await sendViaZeptoMail({ to: recipient, subject, html, filename, pdfBuffer: buffer });
  } else if (process.env.BREVO_API_KEY?.trim()) {
    await sendViaBrevo({ to: recipient, subject, html, filename, pdfBuffer: buffer });
  } else if (process.env.RESEND_API_KEY?.trim()) {
    await sendViaResend({ to: recipient, subject, html, filename, pdfBuffer: buffer });
  } else {
    await sendViaSmtp({ to: recipient, subject, html, filename, pdfBuffer: buffer });
  }
  lastEmailStatus = { ok: true, at: new Date().toISOString(), to: recipient, filename, type: "admin-resend" };
  return { ok: true, to: recipient, filename, pages };
}

/**
 * Fire-and-forget async PDF generation & delivery to user's email.
 * Never throws into the HTTP response path.
 */
export function queueReportEmail({ to, report }) {
  const recipient = String(to || "").trim();
  if (!recipient || !isMailerConfigured()) return false;

  setImmediate(async () => {
    try {
      const { buffer } = await generateExecutivePdfBuffer(report);
      const { subject, filename, html } = buildEmailContent(report);
      if (process.env.ZEPTOMAIL_TOKEN?.trim()) {
        await sendViaZeptoMail({ to: recipient, subject, html, filename, pdfBuffer: buffer });
      } else if (process.env.BREVO_API_KEY?.trim()) {
        await sendViaBrevo({ to: recipient, subject, html, filename, pdfBuffer: buffer });
      } else if (process.env.RESEND_API_KEY?.trim()) {
        await sendViaResend({ to: recipient, subject, html, filename, pdfBuffer: buffer });
      } else {
        await sendViaSmtp({ to: recipient, subject, html, filename, pdfBuffer: buffer });
      }
      lastEmailStatus = { ok: true, at: new Date().toISOString(), to: recipient, filename };
      console.log(`[mailer] Sent executive PDF (${filename}) to ${recipient}`);
    } catch (err) {
      lastEmailStatus = { ok: false, at: new Date().toISOString(), to: recipient, error: err.message };
      trackError({ category: "email_fail", route: "queueReportEmail", message: err.message, meta: { to: recipient } });
      console.error(`[mailer] Failed to email PDF to ${recipient}:`, err.message);
    }
  });
  return true;
}
