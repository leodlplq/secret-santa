import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { addParticipantAction } from "@/lib/actions/participant";

export function AddParticipantForm({
  santaId,
  disabled,
}: {
  santaId: string;
  disabled: boolean;
}) {
  return (
    <form action={addParticipantAction} className="flex flex-col gap-2 sm:flex-row">
      <input type="hidden" name="santaId" value={santaId} />
      <Input
        name="name"
        placeholder="Prénom du participant"
        required
        maxLength={80}
        disabled={disabled}
        aria-label="Prénom du participant"
      />
      <Button type="submit" variant="secondary" disabled={disabled}>
        <Plus aria-hidden />
        Ajouter
      </Button>
    </form>
  );
}
