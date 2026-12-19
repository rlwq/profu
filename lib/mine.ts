// There are no accounts: the browser remembers which mock exams and tests were taken in it.
const KEY = "attempts";
export const MAX_MINE = 200;

export function myAttempts(): string[] {
  try {
    const ids = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(ids) ? ids.filter((id) => typeof id === "string") : [];
  } catch {
    return [];
  }
}

export function rememberAttempt(id: string) {
  try {
    localStorage.setItem(KEY, JSON.stringify([...myAttempts(), id].slice(-MAX_MINE)));
  } catch {}
}
