import { Start } from "@/components/Start";
import { SUBJECTS } from "@/lib/subjects";

type Query = { subject?: string | string[]; topic?: string | string[]; attempt?: string | string[] };

/** A topic in the address (from the plan) opens the chat with the question already asked. */
export default async function Page({ searchParams }: { searchParams: Promise<Query> }) {
  const { subject, topic, attempt } = await searchParams;
  const known = SUBJECTS.find((s) => s.id === subject)?.id ?? "math";
  const asked = typeof topic === "string" && topic.trim() && topic.length <= 80 ? topic.trim() : undefined;
  const from = typeof attempt === "string" && /^[\da-f-]{36}$/.test(attempt) ? attempt : undefined;
  return <Start key={`${known} ${asked}`} initial={known} topic={asked} attempt={from} />;
}
