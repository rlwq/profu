import { Start } from "@/components/Start";
import { getAttempt, nextTask } from "@/lib/db";
import { subjectOf } from "@/lib/subjects";

/** A topic in the address (from the plan) opens the chat with the question already asked. */
export default async function Page({ searchParams }: PageProps<"/">) {
  const { subject, topic, attempt } = await searchParams;
  const known = subjectOf(subject).id;
  const asked = typeof topic === "string" && topic.trim() && topic.length <= 80 ? topic.trim() : undefined;
  const from = typeof attempt === "string" && getAttempt(attempt) ? attempt : undefined;
  const test = asked && from && nextTask(from, asked) ? `/test?${new URLSearchParams({ topic: asked, attempt: from })}` : undefined;
  return <Start key={`${known} ${asked}`} initial={known} topic={asked} attempt={from} test={test} />;
}
