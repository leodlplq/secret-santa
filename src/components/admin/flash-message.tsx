import { AlertTriangle, CheckCircle2 } from "lucide-react";

import { errorMessage } from "@/lib/errors";

const SUCCESS_MESSAGES: Record<string, string> = {
  cree: "Secret Santa créé.",
  enregistre: "Modifications enregistrées.",
  supprime: "Secret Santa supprimé.",
  "participant-ajoute": "Participant ajouté.",
  "participant-supprime": "Participant supprimé.",
  "participant-renomme": "Participant renommé.",
  "tirage-effectue": "Tirage effectué ! Les liens de chaque participant sont prêts.",
  deverrouille:
    "Secret Santa déverrouillé : les affectations ont été effacées.",
  "lien-regenere": "Nouveau lien généré. L'ancien lien ne fonctionne plus.",
};

export function FlashMessage({
  erreur,
  ok,
}: {
  erreur?: string;
  ok?: string;
}) {
  const error = errorMessage(erreur);
  const success = ok ? (SUCCESS_MESSAGES[ok] ?? null) : null;

  if (!error && !success) {
    return null;
  }

  if (error) {
    return (
      <div
        role="alert"
        className="flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive/8 px-4 py-3 text-sm text-destructive"
      >
        <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />
        <span>{error}</span>
      </div>
    );
  }

  return (
    <div
      role="status"
      className="flex items-start gap-2 rounded-md border border-secondary/30 bg-secondary/8 px-4 py-3 text-sm text-secondary"
    >
      <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden />
      <span>{success}</span>
    </div>
  );
}
