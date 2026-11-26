"use client";

import { useRef, useState, useTransition } from "react";
import { Loader2, Plus, Users } from "lucide-react";
import { toast } from "sonner";

import { LockButton } from "@/components/admin/lock-button";
import { ParticipantRowActions } from "@/components/admin/participant-row-actions";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { addParticipant } from "@/lib/actions/participant";
import { errorMessage } from "@/lib/errors";

export type ParticipantListItem = {
  id: string;
  name: string;
};

export function ParticipantsPanel({
  santaId,
  locked,
  initialParticipants,
}: {
  santaId: string;
  locked: boolean;
  initialParticipants: ParticipantListItem[];
}) {
  const [participants, setParticipants] =
    useState<ParticipantListItem[]>(initialParticipants);
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const inputRef = useRef<HTMLInputElement>(null);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const value = name.trim();

    if (!value || pending) {
      return;
    }

    setError(null);
    setName("");

    startTransition(async () => {
      const result = await addParticipant({ santaId, name: value });

      if (result.ok) {
        setParticipants((current) => [...current, result.participant]);
        toast.success(`${result.participant.name} a été ajouté.`);
        inputRef.current?.focus();
      } else {
        setError(errorMessage(result.error));
        setName(value);
      }
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="size-4 text-secondary" aria-hidden />
          Participants ({participants.length})
        </CardTitle>
        <CardDescription>
          {locked
            ? "Le tirage est verrouillé : la liste ne peut plus être modifiée."
            : "Ajoute chaque personne qui participe au tirage."}
        </CardDescription>
      </CardHeader>

      <CardContent className="flex flex-col gap-4 pb-6">
        {!locked ? (
          <form
            onSubmit={handleSubmit}
            className="flex flex-col gap-2 sm:flex-row"
          >
            <Input
              ref={inputRef}
              name="name"
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                if (error) setError(null);
              }}
              placeholder="Prénom du participant"
              maxLength={80}
              disabled={pending}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? "participant-error" : undefined}
              aria-label="Prénom du participant"
            />
            <Button type="submit" variant="secondary" disabled={pending}>
              {pending ? (
                <Loader2 className="animate-spin" aria-hidden />
              ) : (
                <Plus aria-hidden />
              )}
              Ajouter
            </Button>
          </form>
        ) : null}

        {error ? (
          <p
            id="participant-error"
            role="alert"
            className="text-sm text-destructive"
          >
            {error}
          </p>
        ) : null}

        {participants.length === 0 ? (
          <p className="rounded-md border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">
            Aucun participant pour l&apos;instant.
          </p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Prénom</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {participants.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium">{item.name}</TableCell>
                  <TableCell>
                    <ParticipantRowActions
                      santaId={santaId}
                      participant={item}
                      locked={locked}
                      onRenamed={(newName) =>
                        setParticipants((current) =>
                          current.map((entry) =>
                            entry.id === item.id
                              ? { ...entry, name: newName }
                              : entry,
                          ),
                        )
                      }
                      onRemoved={() =>
                        setParticipants((current) =>
                          current.filter((entry) => entry.id !== item.id),
                        )
                      }
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}

        {!locked && participants.length === 1 ? (
          <p className="text-xs text-muted-foreground">
            Ajoute au moins une deuxième personne pour lancer le tirage.
          </p>
        ) : null}

        {!locked ? (
          <div className="flex justify-end border-t border-border pt-4">
            <LockButton
              santaId={santaId}
              participantCount={participants.length}
            />
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
