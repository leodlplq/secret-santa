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

export async function addParticipantAction(formData: FormData): Promise<void> {
  await requireAdmin();

  const santaId = String(formData.get("santaId") ?? "");
  const name = String(formData.get("name") ?? "").trim();

  if (!santaId) {
    redirect("/admin?erreur=lien-invalide");
  }

  if (!name) {
    redirect(`/admin/santas/${santaId}?erreur=participant-requis`);
  }

  const target = getSantaStatus(santaId);

  if (!target) {
    redirect("/admin?erreur=santa-introuvable");
  }

  if (target.status === "locked") {
    redirect(`/admin/santas/${santaId}?erreur=verrouille`);
  }

  const existingCount = db
    .select({ value: count() })
    .from(participant)
    .where(eq(participant.santaId, santaId))
    .get();

  try {
    db.insert(participant)
      .values({
        id: generateId(),
        santaId,
        name,
        nameKey: normalizeName(name),
        token: generateToken(),
        sortOrder: existingCount?.value ?? 0,
      })
      .run();
  } catch (error) {
    if (isUniqueViolation(error)) {
      redirect(`/admin/santas/${santaId}?erreur=participant-doublon`);
    }
    throw error;
  }

  revalidatePath(`/admin/santas/${santaId}`);
  redirect(`/admin/santas/${santaId}?ok=participant-ajoute`);
}

export async function removeParticipantAction(
  formData: FormData,
): Promise<void> {
  await requireAdmin();

  const santaId = String(formData.get("santaId") ?? "");
  const participantId = String(formData.get("participantId") ?? "");

  if (!santaId || !participantId) {
    redirect("/admin?erreur=lien-invalide");
  }

  const target = getSantaStatus(santaId);

  if (!target) {
    redirect("/admin?erreur=santa-introuvable");
  }

  if (target.status === "locked") {
    redirect(`/admin/santas/${santaId}?erreur=verrouille`);
  }

  db.delete(participant)
    .where(
      and(
        eq(participant.id, participantId),
        eq(participant.santaId, santaId),
      ),
    )
    .run();

  revalidatePath(`/admin/santas/${santaId}`);
  redirect(`/admin/santas/${santaId}?ok=participant-supprime`);
}

export async function renameParticipantAction(
  formData: FormData,
): Promise<void> {
  await requireAdmin();

  const santaId = String(formData.get("santaId") ?? "");
  const participantId = String(formData.get("participantId") ?? "");
  const name = String(formData.get("name") ?? "").trim();

  if (!santaId || !participantId) {
    redirect("/admin?erreur=lien-invalide");
  }

  if (!name) {
    redirect(`/admin/santas/${santaId}?erreur=participant-requis`);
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
      redirect(`/admin/santas/${santaId}?erreur=participant-doublon`);
    }
    throw error;
  }

  revalidatePath(`/admin/santas/${santaId}`);
  redirect(`/admin/santas/${santaId}?ok=participant-renomme`);
}

export async function regenerateTokenAction(
  formData: FormData,
): Promise<void> {
  await requireAdmin();

  const santaId = String(formData.get("santaId") ?? "");
  const participantId = String(formData.get("participantId") ?? "");

  if (!santaId || !participantId) {
    redirect("/admin?erreur=lien-invalide");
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
