import { randomBytes, randomUUID } from "node:crypto";

/** Identifiant interne (non exposé publiquement). */
export function generateId(): string {
  return randomUUID();
}

/**
 * Token public d'un participant : 20 octets aléatoires en base64url,
 * soit ~160 bits d'entropie. Impossible à énumérer.
 */
export function generateToken(): string {
  return randomBytes(20).toString("base64url");
}

/**
 * Clé de comparaison d'un nom : minuscules, sans accents, espaces normalisés.
 * Sert à éviter les doublons type "Marie" / "marie" / "Marié  ".
 */
export function normalizeName(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}
