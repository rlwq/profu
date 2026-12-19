export type SubjectId = "math" | "rom" | "hist";

/** `by` goes after "пробник по". */
export const SUBJECTS: { id: SubjectId; name: string; by: string; how: string; field: string }[] = [
  { id: "math", name: "Математика", by: "математике", how: "Пиши решение по шагам: баллы дают и за них.", field: "Решение, каждый шаг с новой строки, в конце ответ" },
  { id: "rom", name: "Румынский", by: "румынскому", how: "Отвечай по-румынски. Ошибки считаются по всей работе.", field: "Твой ответ по-румынски" },
  { id: "hist", name: "История", by: "истории", how: "Объясняй ответы: баллы дают и за аргументы.", field: "Твой ответ" },
];

export const subjectOf = (id: unknown) => SUBJECTS.find((s) => s.id === id) ?? SUBJECTS[0];
