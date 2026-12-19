import { Start } from "@/components/Start";
import { SUBJECTS } from "@/lib/subjects";

export default async function Page({ searchParams }: { searchParams: Promise<{ subject?: string | string[] }> }) {
  const { subject } = await searchParams;
  const known = SUBJECTS.find((s) => s.id === subject);
  return <Start key={known?.id ?? "math"} initial={known?.id ?? "math"} />;
}
