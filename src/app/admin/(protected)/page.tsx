import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CalendarDays, Link2, Plus, Users } from "lucide-react";

import { FlashMessage } from "@/components/admin/flash-message";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { listSantas } from "@/lib/queries";
import { formatEventDate } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Mes Secret Santa",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

type PageProps = {
  searchParams: Promise<{ erreur?: string; ok?: string }>;
};

export default async function AdminHomePage({ searchParams }: PageProps) {
  const { erreur, ok } = await searchParams;
  const santas = listSantas();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold">
            Mes Secret Santa
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Crée un tirage, invite ta famille, puis partage les liens.
          </p>
        </div>
      </div>

      <FlashMessage erreur={erreur} ok={ok} />

      {santas.length === 0 ? (
        <div className="flex flex-col items-center gap-4 rounded-lg border border-dashed border-border bg-card/50 px-6 py-16 text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <Users className="size-5" aria-hidden />
          </span>
          <div>
            <p className="font-display text-xl font-semibold">
              Aucun Secret Santa pour l&apos;instant
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Lance le premier tirage en quelques secondes.
            </p>
          </div>
          <Button asChild variant="festive">
            <Link href="/admin/santas/new">
              <Plus aria-hidden />
              Créer un Secret Santa
            </Link>
          </Button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {santas.map((item) => {
            const date = formatEventDate(item.eventDate);

            return (
              <Card key={item.id} className="justify-between">
                <CardHeader className="gap-3">
                  <div className="flex items-start justify-between gap-3">
                    <CardTitle className="text-xl">{item.name}</CardTitle>
                    {item.status === "locked" ? (
                      <Badge variant="success">Verrouillé</Badge>
                    ) : (
                      <Badge variant="gold">Brouillon</Badge>
                    )}
                  </div>

                  <div className="flex flex-col gap-1 text-sm text-muted-foreground">
                    {date ? (
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarDays className="size-3.5" aria-hidden />
                        {date}
                      </span>
                    ) : null}
                    <span className="inline-flex items-center gap-1.5">
                      <Users className="size-3.5" aria-hidden />
                      {item.participants} participant
                      {item.participants > 1 ? "s" : ""}
                    </span>
                  </div>
                </CardHeader>

                <CardContent className="flex flex-wrap gap-2 pb-6">
                  <Button asChild size="sm" variant="outline">
                    <Link href={`/admin/santas/${item.id}`}>
                      Gérer
                      <ArrowRight aria-hidden />
                    </Link>
                  </Button>

                  {item.status === "locked" ? (
                    <Button asChild size="sm" variant="ghost">
                      <Link href={`/admin/santas/${item.id}/liens`}>
                        <Link2 aria-hidden />
                        Liens
                      </Link>
                    </Button>
                  ) : null}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
