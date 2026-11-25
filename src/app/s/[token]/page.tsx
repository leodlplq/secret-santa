import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { Gift } from "lucide-react";

import { RevealCard } from "@/components/reveal-card";
import { db } from "@/lib/db";
import { participant, santa } from "@/lib/db/schema";
import { formatEventDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Ton Secret Santa",
  robots: { index: false, follow: false, nocache: true },
};

type PageProps = {
  params: Promise<{ token: string }>;
};

export default async function RevealPage({ params }: PageProps) {
  const { token } = await params;

  if (!token) {
    notFound();
  }

  const [row] = await db
    .select({
      santaName: santa.name,
      santaStatus: santa.status,
      eventDate: santa.eventDate,
      rules: santa.rules,
      participantName: participant.name,
      assigneeId: participant.assigneeId,
    })
    .from(participant)
    .innerJoin(santa, eq(participant.santaId, santa.id))
    .where(eq(participant.token, token))
    .limit(1);

  if (!row) {
    notFound();
  }

  if (row.santaStatus !== "locked" || !row.assigneeId) {
    return (
      <main className="flex min-h-dvh flex-col items-center justify-center gap-5 px-6 text-center">
        <span className="flex size-14 items-center justify-center rounded-full border border-accent/40 bg-accent/10 text-primary">
          <Gift className="size-7" aria-hidden />
        </span>
        <h1 className="font-display text-3xl font-semibold">
          Le tirage n&apos;a pas encore eu lieu
        </h1>
        <p className="max-w-sm text-muted-foreground">
          Bonjour {row.participantName}, ton lien fonctionne. Reviens un peu
          plus tard : le tirage au sort n&apos;a pas encore été lancé.
        </p>
      </main>
    );
  }

  const [assignee] = await db
    .select({ name: participant.name })
    .from(participant)
    .where(eq(participant.id, row.assigneeId))
    .limit(1);

  if (!assignee) {
    notFound();
  }

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-5 py-12">
      <RevealCard
        santaName={row.santaName}
        eventDate={formatEventDate(row.eventDate)}
        rules={row.rules}
        assigneeName={assignee.name}
      />
      <p className="mt-6 text-center text-xs text-muted-foreground">
        Ce lien est personnel, garde-le pour toi.
      </p>
    </main>
  );
}
