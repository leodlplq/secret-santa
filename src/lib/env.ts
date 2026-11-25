const FALLBACK_BASE_URL = "http://localhost:3000";

/** URL publique du site, sans slash final (utilisée pour les liens partagés). */
export function getBaseUrl(): string {
  const raw = process.env.BASE_URL?.trim();
  const value = raw && raw.length > 0 ? raw : FALLBACK_BASE_URL;
  return value.replace(/\/+$/, "");
}

/** Secret de signature des cookies de session. */
export function getSessionSecret(): Uint8Array {
  const secret = process.env.SESSION_SECRET?.trim();

  if (!secret || secret.length < 16) {
    if (process.env.NODE_ENV === "production") {
      throw new Error(
        "SESSION_SECRET est manquant ou trop court (16 caractères minimum).",
      );
    }
    return new TextEncoder().encode(
      "dev-secret-only-for-local-development-do-not-use",
    );
  }

  return new TextEncoder().encode(secret);
}
