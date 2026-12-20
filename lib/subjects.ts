export type SubjectId = "math" | "rom" | "hist";

export const SUBJECTS: { id: SubjectId; name: string; example: string; field: string }[] = [
  { id: "math", name: "Mathematics", example: "teorema lui Pitagora", field: "Your solution: each step on a new line, then “Răspuns: …”" },
  { id: "rom", name: "Romanian", example: "sinonime și antonime", field: "Your answer in Romanian" },
  { id: "hist", name: "History", example: "Planul Marshall", field: "Your answer in Romanian" },
];

export const subjectOf = (id: unknown) => SUBJECTS.find((s) => s.id === id) ?? SUBJECTS[0];
