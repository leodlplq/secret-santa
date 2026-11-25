import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Link2, Lock, Users } from "lucide-react";

import { AddParticipantForm } from "@/components/admin/add-participant-form";
import { DeleteSantaButton } from "@/components/admin/delete-santa-button";
import { FlashMessage } from "@/components/admin/flash-message";
import { LockButton } from "@/components/admin/lock-button";
import { ParticipantRowActions } from "@/components/admin/participant-row-actions";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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

          <div className="flex flex-wrap items-center gap-2">
            {locked ? (
              <>
                <Button asChild variant="festive">
                  <Link href={`/admin/santas/${id}/liens`}>
                    <Link2 aria-hidden />
                    Voir les liens
                  </Link>
                </Button>
                <UnlockButton santaId={id} />
              </>
            ) : (
              <LockButton santaId={id} participantCount={participants.length} />
            )}
          </div>
        </div>
      </div>

      <FlashMessage erreur={erreur} ok={ok} />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="size-4 text-secondary" aria-hidden />
              Participants ({participants.length})
            </CardTitle>
            <CardDescription>
              {locked
                ? "Le tirage est verrouillé : la liste ne peut plus être modifiée."
                : "Ajoute chaque personne qui participe au tirage."}
            </CardDescription>
          </CardHeader>

          <CardContent className="flex flex-col gap-4 pb-6">
            <AddParticipantForm santaId={id} disabled={locked} />

            {participants.length === 0 ? (
              <p className="rounded-md border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">
                Aucun participant pour l&apos;instant.
              </p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Prénom</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {participants.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium">{item.name}</TableCell>
                      <TableCell>
                        <ParticipantRowActions
                          santaId={id}
                          participantId={item.id}
                          name={item.name}
                          locked={locked}
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}

            {!locked && participants.length === 1 ? (
              <p className="text-xs text-muted-foreground">
                Ajoute au moins une deuxième personne pour lancer le tirage.
              </p>
            ) : null}
          </CardContent>
        </Card>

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
