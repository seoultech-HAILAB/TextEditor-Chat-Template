import { convertToModelMessages, type ModelMessage, type UIMessage } from "ai";

const SYSTEM_PROMPT = "You are a helpful assistant.";

/*
 * NOTE (kept for reference):
 * Previous version used `editorText` as system-context for the model.
 * Requirement change: do NOT include editorText in buildPrompt.
 *
 * const MAX_EDITOR_CHARS = 8_000;
 *
 * function buildSystemPrompt(editorText?: string) {
 *   const trimmed = (editorText ?? "").trim();
 *   if (!trimmed) {
 *     return "You are a helpful assistant.";
 *   }
 *
 *   const clipped =
 *     trimmed.length > MAX_EDITOR_CHARS
 *       ? `${trimmed.slice(0, MAX_EDITOR_CHARS)}\n\n[...truncated]`
 *       : trimmed;
 *
 *   return [
 *     "You are a helpful writing assistant.",
 *     "Use the editor content as context when it helps answer the user's question.",
 *     "",
 *     "Editor content:",
 *     clipped,
 *   ].join("\n");
 * }
 */

export async function buildPrompt({
  messages,
}: {
  messages: UIMessage[];
}): Promise<{ system: string; messages: ModelMessage[] }> {
  const messagesWithoutIds = messages.map(({ id, ...rest }) => {
    void id;
    return rest;
  });
  const modelMessages = await convertToModelMessages(messagesWithoutIds);

  return { system: SYSTEM_PROMPT, messages: modelMessages };
}
