import Link from "next/link";

import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-5 px-6 text-center">
      <p className="font-display text-6xl font-semibold text-primary">404</p>
      <h1 className="font-display text-2xl font-semibold">
        Ce lien n&apos;existe pas
      </h1>
      <p className="max-w-sm text-muted-foreground">
        Vérifie que tu as bien copié le lien complet. Si le problème persiste,
        demande-le à la personne qui organise le Secret Santa.
      </p>
      <Button asChild variant="outline">
        <Link href="/">Retour à l&apos;accueil</Link>
      </Button>
    </main>
  );
}
