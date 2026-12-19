import type { Message } from "@/lib/model";
import { PROMPTS } from "@/lib/prompts";
import { callModel, ProviderError } from "@/lib/provider";

const MAX_MESSAGES = 20;
const MAX_CHARS = 4000;

const fail = (status: number, error: string) => Response.json({ error }, { status });

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const mode = body?.mode;
  if (typeof mode !== "string" || !Object.hasOwn(PROMPTS, mode) || !isConversation(body.messages)) {
    return fail(400, "Сообщение не получилось прочитать.");
  }

  let res: Response;
  try {
    res = await callModel({
      stream: true, temperature: 0.3, max_tokens: 700,
      messages: [{ role: "system", content: PROMPTS[mode as keyof typeof PROMPTS] }, ...body.messages.slice(-MAX_MESSAGES)],
    }, AbortSignal.any([request.signal, AbortSignal.timeout(90_000)]));
  } catch (e) {
    if (e instanceof ProviderError) return fail(e.status, e.message);
    throw e;
  }

  return new Response(res.body!.pipeThrough(new TextDecoderStream()).pipeThrough(answerText()).pipeThrough(new TextEncoderStream()), {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
  });
}

function isConversation(value: unknown): value is Message[] {
  return (
    Array.isArray(value) &&
    value.length > 0 &&
    value.at(-1)?.role === "user" &&
    value.every((m) => (m?.role === "user" || m?.role === "assistant") && typeof m.content === "string" && m.content.length <= MAX_CHARS)
  );
}

/** Turns the provider's event stream into plain answer text. Events can be split anywhere. */
function answerText() {
  let buffer = "";
  const read = (line: string, out: TransformStreamDefaultController<string>) => {
    if (!line.startsWith("data:")) return;
    const data = line.slice(5).trim();
    if (!data || data === "[DONE]") return;
    const event = JSON.parse(data);
    if (event.error) throw new Error(`Model stream error: ${JSON.stringify(event.error).slice(0, 500)}`);
    const text = event.choices?.[0]?.delta?.content;
    if (text) out.enqueue(text);
  };
  return new TransformStream<string, string>({
    transform(chunk, out) {
      const lines = (buffer + chunk).split(/\r?\n/);
      buffer = lines.pop()!;
      for (const line of lines) read(line, out);
    },
    flush(out) {
      read(buffer, out);
    },
  });
}
