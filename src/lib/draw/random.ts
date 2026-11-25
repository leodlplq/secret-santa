import type { DrawContext, DrawResult, DrawStrategy } from "./types";

const MAX_ATTEMPTS = 500;

function shuffle<T>(input: readonly T[], random: () => number): T[] {
  const items = [...input];
  for (let i = items.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

/**
 * Tirage aléatoire uniforme sans point fixe (chacun offre et reçoit
 * exactement un cadeau, personne ne se tire soi-même).
 *
 * Méthode : mélange de Fisher–Yates puis rejet des permutations
 * contenant un point fixe. Pour N ≥ 3 la probabilité d'acceptation
 * est ≈ 1/e, donc quelques tentatives suffisent.
 */
export const randomStrategy: DrawStrategy = {
  name: "random",
  draw(
    participants,
    ctx: DrawContext = {},
    random: () => number = Math.random,
  ): DrawResult {
    const n = participants.length;

    if (n < 2) {
      return {
        ok: false,
        reason:
          "Il faut au moins deux participants pour lancer le tirage au sort.",
      };
    }

    const ids = participants.map((p) => p.id);
    const exclusions = ctx.exclusions;

    for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt += 1) {
      const shuffled = shuffle(ids, random);
      const assignments = new Map<string, string>();
      let valid = true;

      for (let i = 0; i < n; i += 1) {
        const giver = ids[i];
        const receiver = shuffled[i];

        if (giver === receiver) {
          valid = false;
          break;
        }

        if (exclusions?.get(giver)?.has(receiver)) {
          valid = false;
          break;
        }

        assignments.set(giver, receiver);
      }

      if (valid) {
        return { ok: true, assignments };
      }
    }

    return {
      ok: false,
      reason:
        "Aucun tirage valide n'a pu être trouvé avec ces contraintes. Vérifie les exclusions.",
    };
  },
};
