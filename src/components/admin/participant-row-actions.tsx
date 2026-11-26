"use client";

import { useState, useTransition } from "react";
import { Loader2, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";

import {
  AlertDialog,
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
  removeParticipant,
  renameParticipant,
} from "@/lib/actions/participant";
import { errorMessage } from "@/lib/errors";

type ParticipantRowActionsProps = {
  santaId: string;
  participant: { id: string; name: string };
  locked: boolean;
  onRenamed: (name: string) => void;
  onRemoved: () => void;
};

export function ParticipantRowActions({
  santaId,
  participant,
  locked,
  onRenamed,
  onRemoved,
}: ParticipantRowActionsProps) {
  const [renameOpen, setRenameOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [name, setName] = useState(participant.name);
  const [error, setError] = useState<string | null>(null);
  const [renamePending, startRename] = useTransition();
  const [deletePending, startDelete] = useTransition();

  function handleRename(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const value = name.trim();

    if (renamePending) {
      return;
    }

    if (!value) {
      setError(errorMessage("participant-requis"));
      return;
    }

    setError(null);

    startRename(async () => {
      const result = await renameParticipant({
        santaId,
        participantId: participant.id,
        name: value,
      });

      if (result.ok) {
        onRenamed(result.name ?? value);
        setRenameOpen(false);
        toast.success("Participant renommé.");
      } else {
        setError(errorMessage(result.error));
      }
    });
  }

  function handleDelete(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (deletePending) {
      return;
    }

    startDelete(async () => {
      const result = await removeParticipant({
        santaId,
        participantId: participant.id,
      });

      if (result.ok) {
        onRemoved();
        setDeleteOpen(false);
        toast.success(`${participant.name} a été retiré.`);
      } else {
        setError(errorMessage(result.error));
        setDeleteOpen(false);
        toast.error(errorMessage(result.error) ?? "Suppression impossible.");
      }
    });
  }

  function openRename() {
    setName(participant.name);
    setError(null);
    setRenameOpen(true);
  }

  return (
    <div className="flex justify-end">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            aria-label={`Actions pour ${participant.name}`}
          >
            <MoreHorizontal aria-hidden />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onSelect={openRename}>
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
            <DialogTitle>Renommer {participant.name}</DialogTitle>
          </DialogHeader>

          <form onSubmit={handleRename} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor={`name-${participant.id}`}>Prénom</Label>
              <Input
                id={`name-${participant.id}`}
                name="name"
                value={name}
                onChange={(event) => {
                  setName(event.target.value);
                  if (error) setError(null);
                }}
                maxLength={80}
                aria-invalid={error ? true : undefined}
              />
              {error ? (
                <p role="alert" className="text-sm text-destructive">
                  {error}
                </p>
              ) : null}
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setRenameOpen(false)}
                disabled={renamePending}
              >
                Annuler
              </Button>
              <Button type="submit" disabled={renamePending}>
                {renamePending ? (
                  <Loader2 className="animate-spin" aria-hidden />
                ) : null}
                Enregistrer
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Supprimer {participant.name} ?
            </AlertDialogTitle>
            <AlertDialogDescription>
              Cette personne sera retirée du tirage. Tu pourras toujours
              l&apos;ajouter à nouveau avant de valider.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <form onSubmit={handleDelete}>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={deletePending}>
                Annuler
              </AlertDialogCancel>
              <Button type="submit" variant="destructive" disabled={deletePending}>
                {deletePending ? (
                  <Loader2 className="animate-spin" aria-hidden />
                ) : null}
                Supprimer
              </Button>
            </AlertDialogFooter>
          </form>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
