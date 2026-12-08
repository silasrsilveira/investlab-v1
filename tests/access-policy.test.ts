import assert from "node:assert/strict";
import test from "node:test";
import type { ClassroomSettings } from "../app/lib/classroomTypes";
import { decideStudentJourneyAccess } from "../app/lib/studentAccessPolicy";
import {
  getOwnedStudentDraft,
  getStudentDraftStorageKey,
} from "../app/lib/studentDraftStorage";
import {
  canCreateAccount,
  isValidUsername,
  normalizeUsername,
  roleHome,
} from "../app/lib/accountManagement";

const STUDENT_ID = "11111111-1111-4111-8111-111111111111";
const OTHER_STUDENT_ID = "22222222-2222-4222-8222-222222222222";
const CLASSROOM_ID = "33333333-3333-4333-8333-333333333333";

const classroomSettings: ClassroomSettings = {
  id: CLASSROOM_ID,
  name: "Turma 1A",
  initialCapitalCents: 2_500_000,
  durationYears: 5,
  seed: "seed-da-professora",
};

const baseInput = {
  configured: true,
  userId: STUDENT_ID,
  role: "student" as const,
  participantClassroomId: CLASSROOM_ID,
  classroomSettings,
};

test("unauthenticated visitors are sent to Supabase Auth", () => {
  assert.deepEqual(
    decideStudentJourneyAccess({ ...baseInput, userId: null, role: null }),
    { allowed: false, redirectTo: "/acesso" },
  );
});

test("teachers cannot enter the student journey", () => {
  assert.deepEqual(
    decideStudentJourneyAccess({ ...baseInput, role: "teacher" }),
    { allowed: false, redirectTo: "/professor" },
  );
});

test("administrators cannot enter the student journey", () => {
  assert.deepEqual(
    decideStudentJourneyAccess({ ...baseInput, role: "admin" }),
    { allowed: false, redirectTo: "/admin" },
  );
});

test("students without an active classroom link are sent to join a class", () => {
  assert.deepEqual(
    decideStudentJourneyAccess({
      ...baseInput,
      participantClassroomId: null,
      classroomSettings: null,
    }),
    { allowed: false, redirectTo: "/turma?erro=sem-turma" },
  );
  assert.deepEqual(
    decideStudentJourneyAccess({
      ...baseInput,
      participantClassroomId: CLASSROOM_ID,
      classroomSettings: null,
    }),
    { allowed: false, redirectTo: "/turma?erro=sem-turma" },
  );
});

test("a stale or mismatched class link cannot authorize the journey", () => {
  assert.deepEqual(
    decideStudentJourneyAccess({
      ...baseInput,
      participantClassroomId: OTHER_STUDENT_ID,
    }),
    { allowed: false, redirectTo: "/turma?erro=sem-turma" },
  );
});

test("only an enrolled student receives the professor-defined settings", () => {
  assert.deepEqual(
    decideStudentJourneyAccess(baseInput),
    {
      allowed: true,
      userId: STUDENT_ID,
      classroomSettings,
    },
  );
});

test("missing Supabase configuration fails closed", () => {
  assert.deepEqual(
    decideStudentJourneyAccess({ ...baseInput, configured: false }),
    { allowed: false, redirectTo: "/acesso?erro=supabase" },
  );
});

test("local progress storage is separated by account and rejects foreign drafts", () => {
  assert.notEqual(
    getStudentDraftStorageKey(STUDENT_ID),
    getStudentDraftStorageKey(OTHER_STUDENT_ID),
  );
  const emptyDraft: { ownerId: string | null; xp: number } = {
    ownerId: null,
    xp: 0,
  };
  assert.deepEqual(
    getOwnedStudentDraft(
      { ownerId: STUDENT_ID, xp: 350 },
      STUDENT_ID,
      emptyDraft,
    ),
    { ownerId: STUDENT_ID, xp: 350 },
  );
  assert.deepEqual(
    getOwnedStudentDraft(
      { ownerId: OTHER_STUDENT_ID, xp: 900 },
      STUDENT_ID,
      emptyDraft,
    ),
    { ownerId: STUDENT_ID, xp: 0 },
  );
});

test("username validation is normalized and role registration is restricted", () => {
  assert.equal(normalizeUsername("  Alice.Smith "), "alice.smith");
  assert.equal(isValidUsername("alice.smith"), true);
  assert.equal(isValidUsername("ab"), false);
  assert.equal(canCreateAccount("teacher", "student", CLASSROOM_ID), true);
  assert.equal(canCreateAccount("teacher", "teacher", CLASSROOM_ID), false);
  assert.equal(canCreateAccount("admin", "teacher", ""), true);
  assert.equal(canCreateAccount("admin", "admin", ""), false);
  assert.equal(roleHome("admin"), "/admin");
});
