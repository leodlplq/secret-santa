import { describe, expect, it } from "vitest";

import { drawAssignments } from "@/lib/draw";
import { randomStrategy } from "@/lib/draw/random";
import type { DrawParticipant } from "@/lib/draw/types";

function makeParticipants(count: number): DrawParticipant[] {
  return Array.from({ length: count }, (_, index) => ({
    id: `p${index + 1}`,
    name: `Personne ${index + 1}`,
  }));
}

function assertValidPermutation(
  participants: DrawParticipant[],
  assignments: Map<string, string>,
) {
  expect(assignments.size).toBe(participants.length);

  const receivers = new Set<string>();

  for (const participant of participants) {
    const receiver = assignments.get(participant.id);

    expect(receiver).toBeDefined();
    expect(receiver).not.toBe(participant.id);
    expect(receivers.has(receiver!)).toBe(false);

    receivers.add(receiver!);
  }

  expect(receivers.size).toBe(participants.length);
}

describe("randomStrategy", () => {
  it("produit une permutation sans point fixe sur 10 000 tirages à 5 participants", () => {
    const participants = makeParticipants(5);

    for (let i = 0; i < 10_000; i += 1) {
      const result = randomStrategy.draw(participants);

      expect(result.ok).toBe(true);

      if (result.ok) {
        assertValidPermutation(participants, result.assignments);
      }
    }
  });

  it("fonctionne avec deux participants (échange unique)", () => {
    const participants = makeParticipants(2);
    const result = randomStrategy.draw(participants);

    expect(result.ok).toBe(true);

    if (result.ok) {
      expect(result.assignments.get("p1")).toBe("p2");
      expect(result.assignments.get("p2")).toBe("p1");
    }
  });

  it("fonctionne avec trois participants sur 1 000 tirages", () => {
    const participants = makeParticipants(3);

    for (let i = 0; i < 1_000; i += 1) {
      const result = randomStrategy.draw(participants);
      expect(result.ok).toBe(true);

      if (result.ok) {
        assertValidPermutation(participants, result.assignments);
      }
    }
  });

  it("refuse un seul participant", () => {
    const result = randomStrategy.draw(makeParticipants(1));

    expect(result.ok).toBe(false);
  });

  it("respecte les exclusions", () => {
    const participants = makeParticipants(4);
    const exclusions = new Map<string, Set<string>>([
      ["p1", new Set(["p2"])],
      ["p2", new Set(["p1"])],
      ["p3", new Set(["p4"])],
      ["p4", new Set(["p3"])],
    ]);

    for (let i = 0; i < 1_000; i += 1) {
      const result = randomStrategy.draw(participants, { exclusions });

      expect(result.ok).toBe(true);

      if (result.ok) {
        assertValidPermutation(participants, result.assignments);

        for (const [giver, receiver] of result.assignments) {
          expect(exclusions.get(giver)?.has(receiver)).toBeFalsy();
        }
      }
    }
  });

  it("échoue proprement quand les contraintes sont impossibles", () => {
    const participants = makeParticipants(2);
    const exclusions = new Map<string, Set<string>>([
      ["p1", new Set(["p2"])],
      ["p2", new Set(["p1"])],
    ]);

    const result = randomStrategy.draw(participants, { exclusions });

    expect(result.ok).toBe(false);
  });
});

describe("drawAssignments", () => {
  it("retourne un résultat validé pour la stratégie par défaut", () => {
    const participants = makeParticipants(6);
    const result = drawAssignments(participants);

    expect(result.ok).toBe(true);

    if (result.ok) {
      assertValidPermutation(participants, result.assignments);
    }
  });

  it("échoue avec un seul participant", () => {
    const result = drawAssignments(makeParticipants(1));
    expect(result.ok).toBe(false);
  });

  it("accepte une stratégie explicite", () => {
    const result = drawAssignments(makeParticipants(4), {}, "random");
    expect(result.ok).toBe(true);
  });
});
