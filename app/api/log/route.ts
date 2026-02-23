import { safeValidateUIMessages } from "ai";
import { z } from "zod";
import { appendJsonl } from "@/lib/server/persist";

export const runtime = "nodejs";

const requestSchema = z.object({
  event: z.string(),
  messages: z.unknown().optional(),
  error: z.string().optional(),
  meta: z.unknown().optional(),
});

export async function POST(req: Request) {
  try {
    const body = requestSchema.parse(await req.json());

    const validated =
      body.messages === undefined
        ? undefined
        : await safeValidateUIMessages({ messages: body.messages });

    if (validated && !validated.success) {
      return new Response(validated.error.message, { status: 400 });
    }

    await appendJsonl({
      fileName: "chat-log.jsonl",
      entry: {
        at: new Date().toISOString(),
        event: body.event,
        error: body.error,
        meta: body.meta,
        messages: validated?.success ? validated.data : undefined,
        userAgent: req.headers.get("user-agent"),
      },
    });

    return Response.json({ ok: true });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return new Response(error.message, { status: 400 });
    }
    const message = error instanceof Error ? error.message : "Unknown error";
    return new Response(message, { status: 500 });
  }
}
