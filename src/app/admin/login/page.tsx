import type { Metadata } from "next";
import Link from "next/link";
import { Gift, LogIn } from "lucide-react";

import { FlashMessage } from "@/components/admin/flash-message";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { loginAction, redirectIfAuthenticated } from "@/lib/actions/auth";

export const metadata: Metadata = {
  title: "Connexion organisateur",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

type PageProps = {
  searchParams: Promise<{ erreur?: string }>;
};

export default async function LoginPage({ searchParams }: PageProps) {
  await redirectIfAuthenticated();

  const { erreur } = await searchParams;

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-5 py-12">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex flex-col items-center gap-3 text-center">
          <span className="flex size-14 items-center justify-center rounded-full border border-accent/40 bg-accent/10 text-primary">
            <Gift className="size-7" aria-hidden />
          </span>
          <h1 className="font-display text-3xl font-semibold">
            Espace organisateur
          </h1>
          <p className="text-sm text-muted-foreground">
            Connecte-toi pour gérer tes Secret Santa.
          </p>
        </div>

        <div className="rounded-lg border border-border bg-card p-6 shadow-[var(--shadow-soft)]">
          <form action={loginAction} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="password">Mot de passe</Label>
              <Input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                autoFocus
                required
                placeholder="••••••••"
              />
            </div>

            <Button type="submit" variant="festive" className="w-full">
              <LogIn aria-hidden />
              Se connecter
            </Button>

            <FlashMessage erreur={erreur} />
          </form>
        </div>

        <p className="mt-6 text-center text-sm">
          <Link href="/" className="text-muted-foreground hover:text-foreground">
            Retour à l&apos;accueil
          </Link>
        </p>
      </div>
    </main>
  );
}
