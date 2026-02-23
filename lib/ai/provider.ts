import { openai } from "@ai-sdk/openai";

export function getChatModel() {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error("Missing OPENAI_API_KEY in .env.local");
  }

  const modelId = process.env.OPENAI_MODEL ?? "gpt-4o-mini";
  return openai(modelId);
}

