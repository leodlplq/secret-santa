export type DrawParticipant = {
  id: string;
  name: string;
};

/**
 * Contexte optionnel du tirage. Les exclusions (couples, fratries…)
 * sont déjà prévues : une stratégie future pourra les lire sans
 * modifier le reste de l'application.
 */
export type DrawContext = {
  /** participantId -> ids qu'il ne peut pas tirer au sort. */
  exclusions?: Map<string, Set<string>>;
};

export type DrawResult =
  | { ok: true; assignments: Map<string, string> }
  | { ok: false; reason: string };

export interface DrawStrategy {
  name: string;
  draw(participants: DrawParticipant[], ctx?: DrawContext): DrawResult;
}
