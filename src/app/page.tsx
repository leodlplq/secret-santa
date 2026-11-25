import Link from "next/link";
import { Gift } from "lucide-react";

import { Button } from "@/components/ui/button";

export default function HomePage() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-6 py-16">
      <div className="flex w-full max-w-md flex-col items-center gap-6 text-center">
        <span className="flex size-16 items-center justify-center rounded-full border border-accent/40 bg-accent/10 text-primary">
          <Gift className="size-8" aria-hidden />
        </span>

        <h1 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">
          Secret Santa
        </h1>

        <p className="text-balance text-muted-foreground">
          Ouvre le lien qu&apos;on t&apos;a envoyé pour découvrir à qui tu
          offres un cadeau.
        </p>

        <Button asChild variant="outline">
          <Link href="/admin">Accès organisateur</Link>
        </Button>
      </div>
    </main>
  );
}
