"use client";

import { useState } from "react";
import { Sparkles } from "lucide-react";

import { ChristmasConfetti } from "@/components/christmas-confetti";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type RevealProps = {
  santaName: string;
  eventDate: string | null;
  rules: string | null;
  assigneeName: string;
};

function Ornament({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn("flex items-center gap-3 text-accent", className)}
    >
      <span className="h-px w-8 bg-accent/40" />
      <span className="text-[0.6rem] leading-none">✦</span>
      <span className="h-px w-8 bg-accent/40" />
    </span>
  );
}

export function Reveal({
  santaName,
  eventDate,
  rules,
  assigneeName,
}: RevealProps) {
  const [revealed, setRevealed] = useState(false);

  return (
    <div className="relative flex w-full max-w-2xl flex-col items-center">
      <ChristmasConfetti fire={revealed} />

      <div className="grid w-full place-items-center px-1">
        {/* Avant révélation */}
        <div
          aria-hidden={revealed}
          inert={revealed}
          className={cn(
            "col-start-1 row-start-1 flex w-full flex-col items-center gap-6 py-8 text-center transition-opacity duration-300 motion-reduce:transition-none",
            revealed ? "pointer-events-none opacity-0" : "opacity-100",
          )}
        >
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-muted-foreground">
            Secret Santa
          </p>

          <h1 className="font-display text-4xl font-semibold leading-tight text-balance sm:text-5xl">
            {santaName}
          </h1>

          {eventDate ? (
            <p className="-mt-3 text-sm text-muted-foreground">{eventDate}</p>
          ) : null}

          <Ornament />

          <Button
            size="lg"
            variant="festive"
            onClick={() => setRevealed(true)}
            className="mt-2"
          >
            <Sparkles aria-hidden />
            Voir à qui j&apos;offre
          </Button>

          <p className="text-xs text-muted-foreground">
            Personne d&apos;autre ne verra cette page.
          </p>
        </div>

        {/* Après révélation */}
        <div
          aria-hidden={!revealed}
          className={cn(
            "col-start-1 row-start-1 flex w-full flex-col items-center gap-5 py-8 text-center transition-opacity duration-500 motion-reduce:transition-none",
            revealed
              ? "opacity-100"
              : "pointer-events-none invisible opacity-0",
          )}
        >
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-muted-foreground">
            Tu offres un cadeau à
          </p>

          <p
            aria-live="polite"
            className={cn(
              "font-display text-[clamp(3rem,13vw,6.5rem)] font-semibold leading-[0.95] tracking-tight break-words text-primary",
              revealed ? "animate-reveal-name" : "",
            )}
          >
            {assigneeName}
          </p>

          <Ornament className="opacity-80" />

          {eventDate || santaName ? (
            <p className="-mt-1 text-xs uppercase tracking-[0.18em] text-muted-foreground">
              {[santaName, eventDate].filter(Boolean).join(" · ")}
            </p>
          ) : null}

          {rules ? (
            <div
              className={cn(
                "mt-2 w-full max-w-md border-l-2 border-accent/60 pl-4 text-left",
                revealed ? "animate-reveal-fade" : "",
              )}
            >
              <p className="text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                Les règles
              </p>
              <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed">
                {rules}
              </p>
            </div>
          ) : null}

          <p
            className={cn(
              "mt-1 font-display text-xl text-secondary",
              revealed ? "animate-reveal-fade" : "",
            )}
          >
            Joyeux Noël&nbsp;!
          </p>

          <p
            className={cn(
              "text-xs text-muted-foreground",
              revealed ? "animate-reveal-fade" : "",
            )}
          >
            Ce lien est personnel, garde-le pour toi.
          </p>
        </div>
      </div>
    </div>
  );
}
