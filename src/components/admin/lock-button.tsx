"use client";

import { Shuffle } from "lucide-react";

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
import { lockAndDrawAction } from "@/lib/actions/draw";

export function LockButton({
  santaId,
  participantCount,
}: {
  santaId: string;
  participantCount: number;
}) {
  const disabled = participantCount < 2;

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="festive" disabled={disabled}>
          <Shuffle aria-hidden />
          Valider et tirer au sort
        </Button>
      </AlertDialogTrigger>

      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Lancer le tirage au sort ?</AlertDialogTitle>
          <AlertDialogDescription>
            Les {participantCount} participants seront verrouillés et chacun
            recevra une affectation définitive. Tu pourras toujours revenir en
            arrière, mais cela effacera le tirage.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <AlertDialogFooter>
          <AlertDialogCancel>Annuler</AlertDialogCancel>
          <form action={lockAndDrawAction}>
            <input type="hidden" name="santaId" value={santaId} />
            <AlertDialogAction type="submit" variant="default">
              Lancer le tirage
            </AlertDialogAction>
          </form>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
