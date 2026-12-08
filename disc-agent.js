/**
 * HotGraphic DISC — Live AI Work, Career, Leadership & Team Communication Coach
 * Grounded directly in the user's Adapted + Natural DISC scores, 12 tendencies, or 2-person Match report.
 */

const GEMINI_POOLS = [
  { model: "gemini-3.5-flash", disableThinking: true },
  { model: "gemini-3.5-flash-lite", disableThinking: false },
  { model: "gemini-3.1-flash-lite", disableThinking: false }
];

async function runCoachPrompt(systemInstruction, history, question) {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return { aiLive: false, answer: "AI Coach requires GEMINI_API_KEY." };
  }

  const contents = [];
  for (const turn of (history || []).slice(-6)) {
    if (turn?.text) {
      contents.push({
        role: turn.role === "assistant" ? "model" : "user",
        parts: [{ text: String(turn.text).slice(0, 1200) }]
      });
    }
  }
  contents.push({ role: "user", parts: [{ text: String(question || "").slice(0, 1200) }] });

  for (const pool of GEMINI_POOLS) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 30000);
    try {
      const generationConfig = { temperature: 0.65, maxOutputTokens: 1200 };
      if (pool.disableThinking) generationConfig.thinkingConfig = { thinkingBudget: 0 };
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(pool.model)}:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemInstruction }] },
            contents,
            generationConfig
          })
        }
      );
      const data = await res.json();
      if (!res.ok) continue;
      const parts = data.candidates?.[0]?.content?.parts || [];
      const answer = (parts.find((p) => !p.thought && typeof p.text === "string")?.text || parts[0]?.text || "").trim();
      if (answer) return { aiLive: true, model: pool.model, answer };
    } catch {} finally {
      clearTimeout(timer);
    }
  }
  return { aiLive: false, answer: "Coach is momentarily busy — please ask again in a moment." };
}

export async function askDiscCoach({ report, question, history = [] }) {
  if (!question || !String(question).trim()) throw new Error("Please type your question.");
  const ar = (report?.person?.language || report?.language || "ar") !== "en";
  const isMatch = report?.reportType === "disc-match";

  const contextBlock = isMatch
    ? `2-Person DISC Match (${report.relationship_label}):
- Person A: ${report.personA?.full_name} (${report.personA?.pattern}) — D:${report.personA?.scores?.D} I:${report.personA?.scores?.I} S:${report.personA?.scores?.S} C:${report.personA?.scores?.C}
- Person B: ${report.personB?.full_name} (${report.personB?.pattern}) — D:${report.personB?.scores?.D} I:${report.personB?.scores?.I} S:${report.personB?.scores?.S} C:${report.personB?.scores?.C}
- Pace/Priority: ${report.tension?.label}`
    : `Individual DISC Profile for ${report?.person?.full_name} (${report?.person?.gender}, Focus: ${report?.person?.focus}):
- Combined Style: ${report?.scoring?.combinedCode} (${ar ? report?.scoring?.archetype?.ar : report?.scoring?.archetype?.en})
- Adapted (Graph I): D:${report?.scoring?.adapted?.D} I:${report?.scoring?.adapted?.I} S:${report?.scoring?.adapted?.S} C:${report?.scoring?.adapted?.C} (${report?.scoring?.adaptedCode4})
- Natural (Graph II): D:${report?.scoring?.natural?.D} I:${report?.scoring?.natural?.I} S:${report?.scoring?.natural?.S} C:${report?.scoring?.natural?.C} (${report?.scoring?.naturalCode4})
- Stretch Shifts: ${(report?.scoring?.significantShifts || []).map((s) => `${s.trait}:${s.natural}->${s.adapted}`).join(", ") || "None"}`;

  const systemInstruction = ar
    ? `أنت مستشار DISC تنفيذي ومدرب تطوير مهني وقيادي محترف من HotGraphic.
بيانات التقرير المعتمد أمامك:
${contextBlock}
أجب على سؤال المستخدم بإجابة عملية ومحددة ومباشرة (3-6 نقاط أو فقرتين مركزتين) مبنية على درجات DISC الفعلية أعلاه، بأسلوب دافئ ومهني وإيجابي بالعربية الفصحى السلسة.`
    : `You are an executive HotGraphic DISC Career, Leadership & Communication Coach.
Grounded Report Context:
${contextBlock}
Answer the user's question with warm, concrete, practical guidance (3-6 crisp tips or 2 focused paragraphs) tied directly to their exact DISC scores above.`;

  return runCoachPrompt(systemInstruction, history, question);
}
