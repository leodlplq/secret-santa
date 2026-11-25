"use client";

import { RotateCw } from "lucide-react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { regenerateTokenAction } from "@/lib/actions/participant";

export function RegenerateLinkButton({
  santaId,
  participantId,
  name,
}: {
  santaId: string;
  participantId: string;
  name: string;
}) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button type="button" size="sm" variant="ghost" aria-label={`Régénérer le lien de ${name}`}>
          <RotateCw aria-hidden />
        </Button>
      </AlertDialogTrigger>

      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Régénérer le lien de {name} ?</AlertDialogTitle>
          <AlertDialogDescription>
            L&apos;ancien lien cessera immédiatement de fonctionner. Utile si un
            lien a été partagé par erreur.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <AlertDialogFooter>
          <AlertDialogCancel>Annuler</AlertDialogCancel>
          <form action={regenerateTokenAction}>
            <input type="hidden" name="santaId" value={santaId} />
            <input type="hidden" name="participantId" value={participantId} />
            <AlertDialogAction type="submit">Régénérer</AlertDialogAction>
          </form>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
