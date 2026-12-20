import { Progress } from "@/components/Progress";
import { Shell } from "@/components/Shell";
import { Subjects } from "@/components/Subjects";
import { subjectOf } from "@/lib/subjects";

export default async function Page({ searchParams }: PageProps<"/progress">) {
  const subject = subjectOf((await searchParams).subject);
  return (
    <Shell subject={subject.id} at="progress">
      <Subjects subject={subject.id} base="/progress" />
      <Progress key={subject.id} subject={subject.id} />
    </Shell>
  );
}
