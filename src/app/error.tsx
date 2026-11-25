"use client";

import { useEffect } from "react";

import { Button } from "@/components/ui/button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-5 px-6 text-center">
      <h1 className="font-display text-2xl font-semibold">
        Une erreur est survenue
      </h1>
      <p className="max-w-sm text-muted-foreground">
        Réessaie dans un instant. Si le problème persiste, préviens
        l&apos;organisateur du Secret Santa.
      </p>
      <Button onClick={reset}>Réessayer</Button>
    </main>
  );
}
