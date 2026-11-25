import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type SantaFormProps = {
  action: (formData: FormData) => void | Promise<void>;
  santaId?: string;
  defaultValues?: {
    name: string;
    eventDate: string | null;
    rules: string | null;
  };
  submitLabel: string;
};

export function SantaForm({
  action,
  santaId,
  defaultValues,
  submitLabel,
}: SantaFormProps) {
  return (
    <form action={action} className="flex flex-col gap-5">
      {santaId ? (
        <input type="hidden" name="santaId" value={santaId} />
      ) : null}

      <div className="flex flex-col gap-2">
        <Label htmlFor="name">
          Nom du Secret Santa
          <span className="text-primary">*</span>
        </Label>
        <Input
          id="name"
          name="name"
          required
          maxLength={120}
          defaultValue={defaultValues?.name ?? ""}
          placeholder="Noël 2026"
        />
        <p className="text-xs text-muted-foreground">
          Par exemple « Noël 2026 » ou « Secret Santa cousins ».
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="eventDate">Date de l&apos;événement</Label>
        <Input
          id="eventDate"
          name="eventDate"
          type="date"
          defaultValue={defaultValues?.eventDate ?? ""}
          className="max-w-56"
        />
        <p className="text-xs text-muted-foreground">
          Optionnelle. Elle s&apos;affichera sur la page de révélation.
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="rules">Règles générales</Label>
        <Textarea
          id="rules"
          name="rules"
          maxLength={4000}
          defaultValue={defaultValues?.rules ?? ""}
          placeholder={"Pas plus de 15 €\nDes objets rouges uniquement"}
        />
        <p className="text-xs text-muted-foreground">
          Optionnelles. Un budget, un thème… affichés avec le nom à offrir.
        </p>
      </div>

      <div>
        <Button type="submit" variant="festive">
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
