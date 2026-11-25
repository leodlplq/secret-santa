"use client";

import { useState } from "react";
import { MoreHorizontal, Pencil, Trash2 } from "lucide-react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  removeParticipantAction,
  renameParticipantAction,
} from "@/lib/actions/participant";

type ParticipantRowActionsProps = {
  santaId: string;
  participantId: string;
  name: string;
  locked: boolean;
};

export function ParticipantRowActions({
  santaId,
  participantId,
  name,
  locked,
}: ParticipantRowActionsProps) {
  const [renameOpen, setRenameOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  return (
    <div className="flex justify-end">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            aria-label={`Actions pour ${name}`}
          >
            <MoreHorizontal aria-hidden />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onSelect={() => setRenameOpen(true)}>
            <Pencil aria-hidden />
            Renommer
          </DropdownMenuItem>
          {!locked ? (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                variant="destructive"
                onSelect={() => setDeleteOpen(true)}
              >
                <Trash2 aria-hidden />
                Supprimer
              </DropdownMenuItem>
            </>
          ) : null}
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={renameOpen} onOpenChange={setRenameOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Renommer {name}</DialogTitle>
          </DialogHeader>

          <form action={renameParticipantAction} className="flex flex-col gap-4">
            <input type="hidden" name="santaId" value={santaId} />
            <input type="hidden" name="participantId" value={participantId} />

            <div className="flex flex-col gap-2">
              <Label htmlFor={`name-${participantId}`}>Prénom</Label>
              <Input
                id={`name-${participantId}`}
                name="name"
                defaultValue={name}
                required
                maxLength={80}
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setRenameOpen(false)}
              >
                Annuler
              </Button>
              <Button type="submit">Enregistrer</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Supprimer {name} ?</AlertDialogTitle>
            <AlertDialogDescription>
              Cette personne sera retirée du tirage. Tu pourras toujours
              l&apos;ajouter à nouveau avant de valider.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <form action={removeParticipantAction}>
              <input type="hidden" name="santaId" value={santaId} />
              <input type="hidden" name="participantId" value={participantId} />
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
    </div>
  );
}
