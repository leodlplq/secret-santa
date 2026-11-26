import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Link2, Lock } from "lucide-react";

import { DeleteSantaButton } from "@/components/admin/delete-santa-button";
import { FlashMessage } from "@/components/admin/flash-message";
import { ParticipantsPanel } from "@/components/admin/participants-panel";
import { SantaForm } from "@/components/admin/santa-form";
import { UnlockButton } from "@/components/admin/unlock-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { updateSantaAction } from "@/lib/actions/santa";
import { getSanta, listParticipants } from "@/lib/queries";
import { formatEventDate } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Gérer un Secret Santa",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ erreur?: string; ok?: string }>;
};

export default async function SantaDetailPage({
  params,
  searchParams,
}: PageProps) {
  const { id } = await params;
  const { erreur, ok } = await searchParams;

  const currentSanta = getSanta(id);

  if (!currentSanta) {
    notFound();
  }

  const participants = listParticipants(id);
  const locked = currentSanta.status === "locked";
  const date = formatEventDate(currentSanta.eventDate);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link
          href="/admin"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" aria-hidden />
          Tous les Secret Santa
        </Link>

        <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="font-display text-3xl font-semibold">
                {currentSanta.name}
              </h1>
              {locked ? (
                <Badge variant="success">Verrouillé</Badge>
              ) : (
                <Badge variant="gold">Brouillon</Badge>
              )}
            </div>
            {date ? (
              <p className="mt-1 text-sm text-muted-foreground">{date}</p>
            ) : null}
          </div>

          {locked ? (
            <div className="flex flex-wrap items-center gap-2">
              <Button asChild variant="festive">
                <Link href={`/admin/santas/${id}/liens`}>
                  <Link2 aria-hidden />
                  Voir les liens
                </Link>
              </Button>
              <UnlockButton santaId={id} />
            </div>
          ) : null}
        </div>
      </div>

      <FlashMessage erreur={erreur} ok={ok} />

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <ParticipantsPanel
          santaId={id}
          locked={locked}
          initialParticipants={participants.map((item) => ({
            id: item.id,
            name: item.name,
          }))}
        />

        <Card>
          <CardHeader>
            <CardTitle>Informations</CardTitle>
            <CardDescription>
              Ces informations restent modifiables après le tirage.
            </CardDescription>
          </CardHeader>
          <CardContent className="pb-6">
            <SantaForm
              action={updateSantaAction}
              santaId={id}
              defaultValues={{
                name: currentSanta.name,
                eventDate: currentSanta.eventDate,
                rules: currentSanta.rules,
              }}
              submitLabel="Enregistrer"
            />
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-destructive/20 bg-destructive/5 px-5 py-4">
        <div>
          <p className="text-sm font-medium">Supprimer ce Secret Santa</p>
          <p className="text-xs text-muted-foreground">
            Tous les participants et les liens seront supprimés.
          </p>
        </div>
        <DeleteSantaButton santaId={id} santaName={currentSanta.name} />
      </div>

      {locked ? (
        <p className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
          <Lock className="size-3.5" aria-hidden />
          Tirage effectué le{" "}
          {currentSanta.lockedAt
            ? new Intl.DateTimeFormat("fr-FR", {
                dateStyle: "long",
                timeStyle: "short",
              }).format(currentSanta.lockedAt)
            : "—"}
        </p>
      ) : null}
    </div>
  );
}
