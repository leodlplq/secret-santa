import { randomStrategy } from "./random";
import type {
  DrawContext,
  DrawParticipant,
  DrawResult,
  DrawStrategy,
} from "./types";
import { validateDraw } from "./validate";

/**
 * Registre des stratégies de tirage.
 *
 * Pour ajouter une nouvelle stratégie (exclusions, tirage équilibré,
 * historique…) : créer un fichier qui exporte un `DrawStrategy`, puis
 * l'enregistrer ici (ou via `registerStrategy`). Aucun autre fichier
 * de l'application n'a besoin d'être modifié.
 */
const strategies = new Map<string, DrawStrategy>([
  [randomStrategy.name, randomStrategy],
]);

export function registerStrategy(strategy: DrawStrategy): void {
  strategies.set(strategy.name, strategy);
}

export function listStrategies(): string[] {
  return [...strategies.keys()];
}

export function getStrategy(name?: string): DrawStrategy {
  const requested = name ?? process.env.DRAW_STRATEGY ?? randomStrategy.name;
  return strategies.get(requested) ?? randomStrategy;
}

/**
 * Point d'entrée unique : exécute la stratégie configurée puis valide
 * systématiquement le résultat avant de le retourner.
 */
export function drawAssignments(
  participants: DrawParticipant[],
  ctx: DrawContext = {},
  strategyName?: string,
): DrawResult {
  const strategy = getStrategy(strategyName);
  const result = strategy.draw(participants, ctx);

  if (!result.ok) {
    return result;
  }

  const validation = validateDraw(participants, result.assignments, ctx);

  if (!validation.ok) {
    return { ok: false, reason: validation.reason };
  }

  return result;
}
