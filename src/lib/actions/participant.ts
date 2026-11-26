"use server";

import { and, count, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { requireAdmin } from "@/lib/auth/guard";
import { db } from "@/lib/db";
import { participant, santa } from "@/lib/db/schema";
import {
  generateId,
  generateToken,
  normalizeName,
} from "@/lib/tokens";

export type AddParticipantResult =
  | { ok: true; participant: { id: string; name: string } }
  | { ok: false; error: string };

export type ParticipantActionResult =
  | { ok: true; name?: string }
  | { ok: false; error: string };

const MAX_NAME_LENGTH = 80;

function isUniqueViolation(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    String((error as { code?: string }).code).startsWith("SQLITE_CONSTRAINT")
  );
}

function getSantaStatus(santaId: string) {
  return db
    .select({ id: santa.id, status: santa.status })
    .from(santa)
    .where(eq(santa.id, santaId))
    .get();
}

function participantExists(santaId: string, participantId: string): boolean {
  return Boolean(
    db
      .select({ id: participant.id })
      .from(participant)
      .where(
        and(
          eq(participant.id, participantId),
          eq(participant.santaId, santaId),
        ),
      )
      .get(),
  );
}

export async function addParticipant(input: {
  santaId: string;
  name: string;
}): Promise<AddParticipantResult> {
  await requireAdmin();

  const santaId = (input.santaId ?? "").trim();
  const name = (input.name ?? "").trim();

  if (!santaId) {
    return { ok: false, error: "lien-invalide" };
  }

  if (!name) {
    return { ok: false, error: "participant-requis" };
  }

  if (name.length > MAX_NAME_LENGTH) {
    return { ok: false, error: "nom-trop-long" };
  }

  const target = getSantaStatus(santaId);

  if (!target) {
    return { ok: false, error: "santa-introuvable" };
  }

  if (target.status === "locked") {
    return { ok: false, error: "verrouille" };
  }

  const existingCount = db
    .select({ value: count() })
    .from(participant)
    .where(eq(participant.santaId, santaId))
    .get();

  const id = generateId();

  try {
    db.insert(participant)
      .values({
        id,
        santaId,
        name,
        nameKey: normalizeName(name),
        token: generateToken(),
        sortOrder: existingCount?.value ?? 0,
      })
      .run();
  } catch (error) {
    if (isUniqueViolation(error)) {
      return { ok: false, error: "participant-doublon" };
    }
    throw error;
  }

  revalidatePath("/admin");
  revalidatePath(`/admin/santas/${santaId}`);

  return { ok: true, participant: { id, name } };
}

export async function removeParticipant(input: {
  santaId: string;
  participantId: string;
}): Promise<ParticipantActionResult> {
  await requireAdmin();

  const santaId = (input.santaId ?? "").trim();
  const participantId = (input.participantId ?? "").trim();

  if (!santaId || !participantId) {
    return { ok: false, error: "lien-invalide" };
  }

  const target = getSantaStatus(santaId);

  if (!target) {
    return { ok: false, error: "santa-introuvable" };
  }

  if (target.status === "locked") {
    return { ok: false, error: "verrouille" };
  }

  if (!participantExists(santaId, participantId)) {
    return { ok: false, error: "participant-introuvable" };
  }

  db.delete(participant)
    .where(
      and(
        eq(participant.id, participantId),
        eq(participant.santaId, santaId),
      ),
    )
    .run();

  revalidatePath("/admin");
  revalidatePath(`/admin/santas/${santaId}`);

  return { ok: true };
}

export async function renameParticipant(input: {
  santaId: string;
  participantId: string;
  name: string;
}): Promise<ParticipantActionResult> {
  await requireAdmin();

  const santaId = (input.santaId ?? "").trim();
  const participantId = (input.participantId ?? "").trim();
  const name = (input.name ?? "").trim();

  if (!santaId || !participantId) {
    return { ok: false, error: "lien-invalide" };
  }

  if (!name) {
    return { ok: false, error: "participant-requis" };
  }

  if (name.length > MAX_NAME_LENGTH) {
    return { ok: false, error: "nom-trop-long" };
  }

  if (!participantExists(santaId, participantId)) {
    return { ok: false, error: "participant-introuvable" };
  }

  try {
    db.update(participant)
      .set({ name, nameKey: normalizeName(name) })
      .where(
        and(
          eq(participant.id, participantId),
          eq(participant.santaId, santaId),
        ),
      )
      .run();
  } catch (error) {
    if (isUniqueViolation(error)) {
      return { ok: false, error: "participant-doublon" };
    }
    throw error;
  }

  revalidatePath("/admin");
  revalidatePath(`/admin/santas/${santaId}`);

  return { ok: true, name };
}

export async function regenerateTokenAction(
  formData: FormData,
): Promise<void> {
  await requireAdmin();

  const santaId = String(formData.get("santaId") ?? "");
  const participantId = String(formData.get("participantId") ?? "");

  if (!santaId || !participantId) {
    return;
  }

  db.update(participant)
    .set({ token: generateToken() })
    .where(
      and(
        eq(participant.id, participantId),
        eq(participant.santaId, santaId),
      ),
    )
    .run();

  revalidatePath(`/admin/santas/${santaId}/liens`);
  redirect(`/admin/santas/${santaId}/liens?ok=lien-regenere`);
}
