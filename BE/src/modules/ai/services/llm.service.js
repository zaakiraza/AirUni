import { env } from "../../../config/env.js";

// Minimal OpenRouter client (OpenAI-compatible chat completions API). Throws on any problem so callers can fall back.
export const aiAvailable = () => Boolean(env.openRouterKey);

async function chat({ system, prompt, maxTokens, json }) {
  if (!aiAvailable()) throw new Error("AI not configured");

  const res = await fetch(`${env.openRouterBaseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.openRouterKey}`,
      "Content-Type": "application/json",
      "HTTP-Referer": env.clientUrl, // optional attribution headers recommended by OpenRouter
      "X-Title": "TaleemLink",
    },
    body: JSON.stringify({
      model: env.openRouterModel,
      max_tokens: maxTokens,
      temperature: 0.7,
      ...(json ? { response_format: { type: "json_object" } } : {}),
      messages: [
        { role: "system", content: system },
        { role: "user", content: prompt },
      ],
    }),
    signal: AbortSignal.timeout(25_000),
  });

  if (!res.ok) throw new Error(`OpenRouter ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const data = await res.json();
  const text = data.choices?.[0]?.message?.content?.trim();
  if (!text) throw new Error("Empty AI response");
  return text;
}

// Models sometimes wrap JSON in ```json fences even in JSON mode
const parseJson = (text) => JSON.parse(text.replace(/^```(?:json)?\s*|\s*```$/g, ""));

export async function askJson({ system, prompt, maxTokens = 1200 }) {
  return parseJson(await chat({ system, prompt, maxTokens, json: true }));
}

export const askText = ({ system, prompt, maxTokens = 500 }) => chat({ system, prompt, maxTokens, json: false });
