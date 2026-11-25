import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Info, Link2 } from "lucide-react";

import { CopyButton } from "@/components/admin/copy-button";
import { FlashMessage } from "@/components/admin/flash-message";
import { RegenerateLinkButton } from "@/components/admin/regenerate-link-button";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getBaseUrl } from "@/lib/env";
import { getSanta, listParticipants } from "@/lib/queries";

export const metadata: Metadata = {
  title: "Liens de partage",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ erreur?: string; ok?: string }>;
};

export default async function LinksPage({ params, searchParams }: PageProps) {
  const { id } = await params;
  const { erreur, ok } = await searchParams;

  const currentSanta = getSanta(id);

  if (!currentSanta) {
    notFound();
  }

  const participants = listParticipants(id);
  const baseUrl = getBaseUrl();

  const links = participants.map((item) => ({
    id: item.id,
    name: item.name,
    link: `${baseUrl}/s/${item.token}`,
  }));

  const allLinksText = [
    `Secret Santa — ${currentSanta.name}`,
    "",
    ...links.map((item) => `${item.name} : ${item.link}`),
  ].join("\n");

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link
          href={`/admin/santas/${id}`}
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" aria-hidden />
          Retour au Secret Santa
        </Link>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-3xl font-semibold">
              Les liens — {currentSanta.name}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Un lien personnel par participant. À envoyer en privé.
            </p>
          </div>

          {links.length > 0 ? (
            <CopyButton
              text={allLinksText}
              label="Copier tous les liens"
              variant="outline"
            />
          ) : null}
        </div>
      </div>

      <FlashMessage erreur={erreur} ok={ok} />

      {currentSanta.status !== "locked" ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Le tirage n&apos;a pas eu lieu</CardTitle>
            <CardDescription>
              Valide le tirage pour générer les affectations et partager les
              liens.
            </CardDescription>
          </CardHeader>
          <CardContent className="pb-6">
            <Button asChild variant="festive">
              <Link href={`/admin/santas/${id}`}>Retour au Secret Santa</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="flex items-start gap-2 rounded-md border border-accent/30 bg-accent/5 px-4 py-3 text-sm">
            <Info className="mt-0.5 size-4 shrink-0 text-accent-foreground" aria-hidden />
            <p className="text-muted-foreground">
              Chaque lien ouvre directement la révélation de la personne
              concernée. Ne les partage pas dans un groupe : envoie chaque lien
              individuellement.
            </p>
          </div>

          {links.length === 0 ? (
            <p className="rounded-md border border-dashed border-border px-4 py-10 text-center text-sm text-muted-foreground">
              Aucun participant.
            </p>
          ) : (
            <ul className="flex flex-col gap-3">
              {links.map((item) => {
                const message = `Coucou ${item.name} ! Pour le Secret Santa « ${currentSanta.name} », voici ton lien personnel (garde-le pour toi) : ${item.link}`;

                return (
                  <li
                    key={item.id}
                    className="flex flex-col gap-3 rounded-md border border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="font-medium">{item.name}</p>
                      <p className="mt-0.5 truncate font-mono text-xs text-muted-foreground">
                        {item.link}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <CopyButton text={item.link} label="Lien" />
                      <CopyButton
                        text={message}
                        label="Message"
                        variant="ghost"
                      />
                      <RegenerateLinkButton
                        santaId={id}
                        participantId={item.id}
                        name={item.name}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}

          <p className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
            <Link2 className="size-3.5" aria-hidden />
            Les liens restent valables tant que tu ne les régénères pas.
          </p>
        </>
      )}
    </div>
  );
}
