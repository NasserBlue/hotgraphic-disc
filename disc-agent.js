/**
 * HotGraphic DISC — Live AI Work, Career, Leadership & Team Communication Coach
 * Grounded directly in the user's Adapted + Natural DISC scores, 12 tendencies, or 2-person Match report.
 */

import { callAiChat, hasAnyAiKey } from "./ai-failover.js";

async function runCoachPrompt(systemInstruction, history, question) {
  if (!hasAnyAiKey()) {
    return { aiLive: false, answer: "AI Coach requires an AI API key." };
  }
  const res = await callAiChat({
    systemInstruction,
    history,
    question,
    temperature: 0.65,
    maxTokens: 1200,
    timeoutMs: 30000,
    jsonMode: false
  });
  if (res.ok && res.text) {
    return { aiLive: true, model: res.model, answer: res.text };
  }
  return { aiLive: false, error: res.error, answer: "Coach is momentarily busy — please ask again in a moment." };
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
