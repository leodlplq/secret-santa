import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { FlashMessage } from "@/components/admin/flash-message";
import { SantaForm } from "@/components/admin/santa-form";
import { createSantaAction } from "@/lib/actions/santa";

export const metadata: Metadata = {
  title: "Nouveau Secret Santa",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

type PageProps = {
  searchParams: Promise<{ erreur?: string }>;
};

export default async function NewSantaPage({ searchParams }: PageProps) {
  const { erreur } = await searchParams;

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-6">
      <div>
        <Link
          href="/admin"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" aria-hidden />
          Retour
        </Link>
        <h1 className="mt-3 font-display text-3xl font-semibold">
          Nouveau Secret Santa
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Donne-lui un nom, puis ajoute les participants.
        </p>
      </div>

      <FlashMessage erreur={erreur} />

      <div className="rounded-lg border border-border bg-card p-6 shadow-[var(--shadow-soft)]">
        <SantaForm action={createSantaAction} submitLabel="Créer" />
      </div>
    </div>
  );
}
