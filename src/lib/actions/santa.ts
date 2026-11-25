"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { requireAdmin } from "@/lib/auth/guard";
import { db } from "@/lib/db";
import { santa } from "@/lib/db/schema";
import { generateId } from "@/lib/tokens";

const santaInput = z.object({
  name: z.string().trim().min(1).max(120),
  eventDate: z.string().trim(),
  rules: z.string().trim().max(4000),
});

function parseSantaForm(formData: FormData) {
  return santaInput.safeParse({
    name: String(formData.get("name") ?? ""),
    eventDate: String(formData.get("eventDate") ?? ""),
    rules: String(formData.get("rules") ?? ""),
  });
}

function isValidDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00Z`);
  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  );
}

export async function createSantaAction(formData: FormData): Promise<void> {
  await requireAdmin();

  const parsed = parseSantaForm(formData);

  if (!parsed.success) {
    redirect("/admin/santas/new?erreur=nom-requis");
  }

  const { name, eventDate, rules } = parsed.data;

  if (eventDate.length > 0 && !isValidDate(eventDate)) {
    redirect("/admin/santas/new?erreur=date-invalide");
  }

  const id = generateId();

  db.insert(santa)
    .values({
      id,
      name,
      eventDate: eventDate.length > 0 ? eventDate : null,
      rules: rules.length > 0 ? rules : null,
    })
    .run();

  revalidatePath("/admin");
  redirect(`/admin/santas/${id}?ok=cree`);
}

export async function updateSantaAction(formData: FormData): Promise<void> {
  await requireAdmin();

  const santaId = String(formData.get("santaId") ?? "");
  const parsed = parseSantaForm(formData);

  if (!parsed.success) {
    redirect(`/admin/santas/${santaId}?erreur=nom-requis`);
  }

  const { name, eventDate, rules } = parsed.data;

  if (eventDate.length > 0 && !isValidDate(eventDate)) {
    redirect(`/admin/santas/${santaId}?erreur=date-invalide`);
  }

  const existing = db
    .select({ id: santa.id })
    .from(santa)
    .where(eq(santa.id, santaId))
    .get();

  if (!existing) {
    redirect("/admin?erreur=santa-introuvable");
  }

  db.update(santa)
    .set({
      name,
      eventDate: eventDate.length > 0 ? eventDate : null,
      rules: rules.length > 0 ? rules : null,
    })
    .where(eq(santa.id, santaId))
    .run();

  revalidatePath("/admin");
  revalidatePath(`/admin/santas/${santaId}`);
  redirect(`/admin/santas/${santaId}?ok=enregistre`);
}

export async function deleteSantaAction(formData: FormData): Promise<void> {
  await requireAdmin();

  const santaId = String(formData.get("santaId") ?? "");

  if (!santaId) {
    redirect("/admin?erreur=lien-invalide");
  }

  db.delete(santa).where(eq(santa.id, santaId)).run();

  revalidatePath("/admin");
  redirect("/admin?ok=supprime");
}
