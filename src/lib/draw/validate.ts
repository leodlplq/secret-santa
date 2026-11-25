import type { DrawContext, DrawParticipant } from "./types";

export type DrawValidation =
  | { ok: true }
  | { ok: false; reason: string };

/**
 * Garde-fou exécuté après chaque stratégie : le tirage doit être une
 * permutation complète, sans point fixe, respectant les exclusions.
 */
export function validateDraw(
  participants: DrawParticipant[],
  assignments: Map<string, string>,
  ctx: DrawContext = {},
): DrawValidation {
  const ids = participants.map((p) => p.id);

  if (ids.length < 2) {
    return { ok: false, reason: "Il faut au moins deux participants." };
  }

  if (assignments.size !== ids.length) {
    return {
      ok: false,
      reason: "Tous les participants n'ont pas reçu d'affectation.",
    };
  }

  const receivers = new Set<string>();

  for (const id of ids) {
    const receiver = assignments.get(id);

    if (!receiver) {
      return {
        ok: false,
        reason: "Un participant n'a pas d'affectation.",
      };
    }

    if (receiver === id) {
      return {
        ok: false,
        reason: "Un participant a été tiré par lui-même.",
      };
    }

    if (!ids.includes(receiver)) {
      return {
        ok: false,
        reason: "Une affectation pointe vers un participant inconnu.",
      };
    }

    if (receivers.has(receiver)) {
      return {
        ok: false,
        reason: "Un participant reçoit plusieurs cadeaux.",
      };
    }

    if (ctx.exclusions?.get(id)?.has(receiver)) {
      return {
        ok: false,
        reason: "Une exclusion n'a pas été respectée.",
      };
    }

    receivers.add(receiver);
  }

  if (receivers.size !== ids.length) {
    return {
      ok: false,
      reason: "Tous les participants ne reçoivent pas un cadeau.",
    };
  }

  return { ok: true };
}
