"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { requireAdmin } from "@/lib/auth/guard";
import { db, sqlite } from "@/lib/db";
import { participant, santa } from "@/lib/db/schema";
import { drawAssignments } from "@/lib/draw";

export async function lockAndDrawAction(formData: FormData): Promise<void> {
  await requireAdmin();

  const santaId = String(formData.get("santaId") ?? "");

  if (!santaId) {
    redirect("/admin?erreur=lien-invalide");
  }

  const target = db.select().from(santa).where(eq(santa.id, santaId)).get();

  if (!target) {
    redirect("/admin?erreur=santa-introuvable");
  }

  if (target.status === "locked") {
    redirect(`/admin/santas/${santaId}?erreur=deja-verrouille`);
  }

  const participants = db
    .select({ id: participant.id, name: participant.name })
    .from(participant)
    .where(eq(participant.santaId, santaId))
    .orderBy(participant.sortOrder)
    .all();

  if (participants.length < 2) {
    redirect(`/admin/santas/${santaId}?erreur=participants-insuffisants`);
  }

  const result = drawAssignments(participants);

  if (!result.ok) {
    redirect(`/admin/santas/${santaId}?erreur=tirage-impossible`);
  }

  const assignments = result.assignments;

  const applyDraw = sqlite.transaction(() => {
    for (const [giverId, receiverId] of assignments) {
      db.update(participant)
        .set({ assigneeId: receiverId })
        .where(
          and(
            eq(participant.id, giverId),
            eq(participant.santaId, santaId),
          ),
        )
        .run();
    }

    db.update(santa)
      .set({ status: "locked", lockedAt: new Date() })
      .where(eq(santa.id, santaId))
      .run();
  });

  applyDraw();

  revalidatePath("/admin");
  revalidatePath(`/admin/santas/${santaId}`);
  redirect(`/admin/santas/${santaId}/liens?ok=tirage-effectue`);
}

export async function unlockSantaAction(formData: FormData): Promise<void> {
  await requireAdmin();

  const santaId = String(formData.get("santaId") ?? "");

  if (!santaId) {
    redirect("/admin?erreur=lien-invalide");
  }

  const unlock = sqlite.transaction(() => {
    db.update(participant)
      .set({ assigneeId: null })
      .where(eq(participant.santaId, santaId))
      .run();

    db.update(santa)
      .set({ status: "draft", lockedAt: null })
      .where(eq(santa.id, santaId))
      .run();
  });

  unlock();

  revalidatePath("/admin");
  revalidatePath(`/admin/santas/${santaId}`);
  redirect(`/admin/santas/${santaId}?ok=deverrouille`);
}
