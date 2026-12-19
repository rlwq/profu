import { Progress } from "@/components/Progress";
import { Top } from "@/components/Top";
import { subjectOf } from "@/lib/subjects";

export default async function Page({ searchParams }: PageProps<"/progress">) {
  const subject = subjectOf((await searchParams).subject);
  return (
    <>
      <Top subject={subject.id} base="/progress"><span className="medium">Мой прогресс</span></Top>
      <Progress key={subject.id} subject={subject.id} />
    </>
  );
}
