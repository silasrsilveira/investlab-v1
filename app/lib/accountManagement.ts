export type AccountRole = "admin" | "teacher" | "student";
export type AccountActor = "admin" | "teacher" | "student" | null;

export function normalizeUsername(value: string) {
  return value.trim().toLowerCase();
}

export function isValidUsername(value: string) {
  return /^[a-z0-9][a-z0-9._-]{2,31}$/.test(value);
}

export function usernameEmail(username: string) {
  return `${username}@users.investlab.invalid`;
}

export function canCreateAccount(
  actor: AccountActor,
  requested: AccountRole,
  classroomId: string,
) {
  if (actor === "admin") {
    return requested === "teacher" || requested === "student";
  }
  return actor === "teacher" && requested === "student" && !!classroomId;
}

export function roleHome(role: AccountRole) {
  if (role === "admin") return "/admin";
  if (role === "teacher") return "/professor";
  return "/turma";
}
