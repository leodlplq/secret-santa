"use client";

import { LockOpen } from "lucide-react";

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
import { unlockSantaAction } from "@/lib/actions/draw";

export function UnlockButton({ santaId }: { santaId: string }) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="outline">
          <LockOpen aria-hidden />
          Déverrouiller
        </Button>
      </AlertDialogTrigger>

      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Déverrouiller le Secret Santa ?</AlertDialogTitle>
          <AlertDialogDescription>
            Toutes les affectations seront effacées et les liens déjà partagés
            n&apos;afficheront plus rien jusqu&apos;au prochain tirage. Cette
            action est à réserver aux corrections avant Noël.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <AlertDialogFooter>
          <AlertDialogCancel>Annuler</AlertDialogCancel>
          <form action={unlockSantaAction}>
            <input type="hidden" name="santaId" value={santaId} />
            <AlertDialogAction type="submit" variant="destructive">
              Déverrouiller
            </AlertDialogAction>
          </form>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
