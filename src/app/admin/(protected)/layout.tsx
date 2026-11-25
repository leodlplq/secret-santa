import Link from "next/link";
import { Gift, LogOut, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { requireAdmin } from "@/lib/auth/guard";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireAdmin();

  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-3">
          <Link
            href="/admin"
            className="flex items-center gap-2 font-display text-lg font-semibold"
          >
            <span className="flex size-9 items-center justify-center rounded-full border border-accent/40 bg-accent/10 text-primary">
              <Gift className="size-4" aria-hidden />
            </span>
            Secret Santa
          </Link>

          <div className="flex items-center gap-2">
            <Button asChild size="sm" variant="outline">
              <Link href="/admin/santas/new">
                <Plus aria-hidden />
                <span className="hidden sm:inline">Nouveau</span>
              </Link>
            </Button>

            <form action="/admin/logout" method="post">
              <Button type="submit" size="sm" variant="ghost">
                <LogOut aria-hidden />
                <span className="hidden sm:inline">Déconnexion</span>
              </Button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl px-5 py-8">{children}</main>
    </div>
  );
}
