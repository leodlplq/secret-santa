"use client";

import { Trash2 } from "lucide-react";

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
import { deleteSantaAction } from "@/lib/actions/santa";

export function DeleteSantaButton({
  santaId,
  santaName,
}: {
  santaId: string;
  santaName: string;
}) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="ghost" className="text-destructive hover:bg-destructive/10">
          <Trash2 aria-hidden />
          Supprimer
        </Button>
      </AlertDialogTrigger>

      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Supprimer « {santaName} » ?</AlertDialogTitle>
          <AlertDialogDescription>
            Le Secret Santa, ses participants et tous les liens déjà partagés
            seront définitivement supprimés. Cette action est irréversible.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <AlertDialogFooter>
          <AlertDialogCancel>Annuler</AlertDialogCancel>
          <form action={deleteSantaAction}>
            <input type="hidden" name="santaId" value={santaId} />
            <AlertDialogAction
              type="submit"
              variant="destructive"
              className="w-full sm:w-auto"
            >
              Supprimer
            </AlertDialogAction>
          </form>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
