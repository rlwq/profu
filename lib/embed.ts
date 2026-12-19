// Turns text into vectors, so the textbook can be searched by meaning. The model runs on this computer: open weights, code and training data.
import { createHash } from "node:crypto";
import { createReadStream, existsSync, mkdirSync, createWriteStream, renameSync, rmSync } from "node:fs";
import { join } from "node:path";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import type { LlamaEmbeddingContext, LlamaModel } from "node-llama-cpp";

const FILE = "nomic-embed-text-v2-moe.Q8_0.gguf";
const URL = `https://huggingface.co/nomic-ai/nomic-embed-text-v2-moe-GGUF/resolve/main/${FILE}`;
const SHA256 = "06e7a7e594a26985523c18383aba4aad39fe6e14f08ffc6ab5b554e1ccdc3cff";
const path = join(process.cwd(), "models", FILE);

/** Downloads the model (512 MB) if it is not here yet. */
export async function getModel() {
  if (existsSync(path)) return;
  mkdirSync("models", { recursive: true });
  const res = await fetch(URL);
  if (!res.ok || !res.body) throw new Error(`${URL}: ${res.status}`);
  const part = `${path}.part`;
  await pipeline(Readable.fromWeb(res.body as import("node:stream/web").ReadableStream), createWriteStream(part));
  const hash = createHash("sha256");
  await pipeline(createReadStream(part), hash);
  if (hash.digest("hex") !== SHA256) {
    rmSync(part);
    throw new Error("The downloaded model is damaged");
  }
  renameSync(part, path);
}

let loading: Promise<{ model: LlamaModel; context: LlamaEmbeddingContext }> | undefined;
async function load() {
  const { getLlama } = await import("node-llama-cpp");
  const llama = await getLlama({ build: "never", logLevel: "error" as never });
  const model = await llama.loadModel({ modelPath: path });
  return { model, context: await model.createEmbeddingContext({ contextSize: 512 }) };
}

/** The model was trained to tell questions from texts by these prefixes. */
export async function embed(kind: "query" | "document", text: string): Promise<Float32Array> {
  loading ??= load().catch((e) => {
    loading = undefined;
    throw e;
  });
  const { model, context } = await loading;
  const { vector } = await context.getEmbeddingFor(model.tokenize(`search_${kind}: ${text}`).slice(0, 500));
  const length = Math.hypot(...vector);
  return Float32Array.from(vector, (x) => x / length);
}
