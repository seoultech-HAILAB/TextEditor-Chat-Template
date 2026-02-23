import { safeValidateUIMessages, streamText } from "ai";
import { z } from "zod";
import { buildPrompt } from "@/lib/ai/buildPrompt";
import { getChatModel } from "@/lib/ai/provider";

export const runtime = "nodejs";

const requestSchema = z.object({
  messages: z.unknown(),
  // NOTE (kept for reference): previously accepted `editorText` and used it in buildPrompt.
  // editorText: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    const body = requestSchema.parse(await req.json());

    const validated = await safeValidateUIMessages({ messages: body.messages });
    if (!validated.success) {
      return new Response(validated.error.message, { status: 400 });
    }

    const { system, messages } = await buildPrompt({
      messages: validated.data,
      // NOTE (kept for reference): previously passed editorText into buildPrompt.
      // editorText: body.editorText,
    });

    const model = getChatModel();
    const result = streamText({ model, system, messages });
    return result.toUIMessageStreamResponse();
  } catch (error) {
    if (error instanceof z.ZodError) {
      return new Response(error.message, { status: 400 });
    }
    const message = error instanceof Error ? error.message : "Unknown error";
    return new Response(message, { status: 500 });
  }
}
