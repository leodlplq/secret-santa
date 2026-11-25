"use client";

import { useState } from "react";
import { Gift, Sparkles } from "lucide-react";

import { ChristmasConfetti } from "@/components/christmas-confetti";
import { Button } from "@/components/ui/button";

type RevealCardProps = {
  santaName: string;
  eventDate: string | null;
  rules: string | null;
  assigneeName: string;
};

export function RevealCard({
  santaName,
  eventDate,
  rules,
  assigneeName,
}: RevealCardProps) {
  const [revealed, setRevealed] = useState(false);

  return (
    <div className="w-full max-w-xl">
      <ChristmasConfetti fire={revealed} />

      <div className="[perspective:1600px]">
        <div
          className="card-3d relative h-[30rem] w-full sm:h-[34rem]"
          data-revealed={revealed}
        >
          {/* Face avant */}
          <div
            aria-hidden={revealed}
            className="card-face card-face-front absolute inset-0 flex flex-col items-center justify-center gap-7 rounded-[1.5rem] border-2 border-accent/40 bg-card px-6 py-10 text-center shadow-[var(--shadow-soft)]"
          >
            <span className="flex size-16 items-center justify-center rounded-full border border-accent/40 bg-accent/10 text-primary">
              <Gift className="size-8" aria-hidden />
            </span>

            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                Secret Santa
              </p>
              <h1 className="font-display text-3xl font-semibold text-balance sm:text-4xl">
                {santaName}
              </h1>
              {eventDate ? (
                <p className="text-sm text-muted-foreground">{eventDate}</p>
              ) : null}
            </div>

            <Button
              size="lg"
              variant="festive"
              className="mt-2"
              onClick={() => setRevealed(true)}
              tabIndex={revealed ? -1 : 0}
            >
              <Sparkles aria-hidden />
              Voir à qui j&apos;offre
            </Button>
          </div>

          {/* Face arrière */}
          <div className="card-face card-face-back absolute inset-0 flex flex-col items-center justify-center gap-4 overflow-y-auto rounded-[1.5rem] border-2 border-accent/40 bg-card px-6 py-10 text-center shadow-[var(--shadow-soft)]">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              Tu offres un cadeau à
            </p>

            <p
              aria-live="polite"
              className="animate-reveal-name font-display text-6xl font-semibold leading-tight break-words text-primary sm:text-7xl"
            >
              {assigneeName}
            </p>

            {rules ? (
              <div className="animate-reveal-fade mt-2 w-full rounded-md border border-accent/30 bg-accent/5 px-4 py-3 text-left">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Les règles
                </p>
                <p className="mt-1 whitespace-pre-line text-sm leading-relaxed">
                  {rules}
                </p>
              </div>
            ) : null}

            <p className="animate-reveal-fade mt-1 font-display text-lg text-secondary">
              Joyeux Noël&nbsp;!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
