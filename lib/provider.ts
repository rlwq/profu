// Any server with an OpenAI-style API works here, including llama.cpp on our own machine.
export type ChatMessage = { role: "system" | "user" | "assistant"; content: string };
export type ModelRequest = { model?: string; messages: ChatMessage[]; temperature: number; max_tokens: number; stream?: boolean };

export class ProviderError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

/** Sends a request to the model. Throws ProviderError with a message that the pupil can read. */
export async function callModel(request: ModelRequest, signal: AbortSignal) {
  const { MODEL_BASE_URL, MODEL_NAME, MODEL_API_KEY } = process.env;
  if (!MODEL_BASE_URL || !MODEL_NAME || !MODEL_API_KEY) {
    throw new ProviderError(503, "Модель ещё не подключена: добавь ключ в файл .env.local.");
  }
  let res: Response;
  try {
    res = await fetch(`${MODEL_BASE_URL.replace(/\/+$/, "")}/chat/completions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${MODEL_API_KEY}`, "User-Agent": "Profu/0.1" },
      body: JSON.stringify({ model: MODEL_NAME, ...request }),
      signal,
    });
  } catch (e) {
    console.error("Model request failed:", e);
    throw new ProviderError(502, "Модель не отвечает. Попробуй ещё раз.");
  }
  if (!res.ok || !res.body) {
    console.error("Model error", res.status, (await res.text()).slice(0, 500));
    if (res.status === 401 || res.status === 403) throw new ProviderError(502, "Провайдер не принял ключ. Проверь его в .env.local.");
    if (res.status === 402) throw new ProviderError(502, "У провайдера закончились деньги на счёте.");
    if (res.status === 429) throw new ProviderError(429, "Слишком много вопросов сразу. Подожди минуту.");
    throw new ProviderError(502, "Модель не смогла ответить. Попробуй ещё раз.");
  }
  return res;
}
