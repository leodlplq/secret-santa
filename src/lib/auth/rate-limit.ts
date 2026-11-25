/**
 * Rate limiting simple en mémoire : suffisant pour une instance unique
 * (SQLite impose de toute façon un seul réplica). Se réinitialise au
 * redémarrage du conteneur.
 */
const WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 5;

const attempts = new Map<string, number[]>();

export type RateLimitResult =
  | { allowed: true }
  | { allowed: false; retryAfterSeconds: number };

export function checkLoginRateLimit(key: string): RateLimitResult {
  const now = Date.now();
  const recent = (attempts.get(key) ?? []).filter(
    (timestamp) => now - timestamp < WINDOW_MS,
  );

  if (recent.length >= MAX_ATTEMPTS) {
    const oldest = recent[0]!;
    const retryAfterSeconds = Math.ceil(
      (WINDOW_MS - (now - oldest)) / 1000,
    );
    attempts.set(key, recent);
    return { allowed: false, retryAfterSeconds };
  }

  attempts.set(key, recent);
  return { allowed: true };
}

export function registerFailedLogin(key: string): void {
  const now = Date.now();
  const recent = (attempts.get(key) ?? []).filter(
    (timestamp) => now - timestamp < WINDOW_MS,
  );
  recent.push(now);
  attempts.set(key, recent);
}

export function clearLoginAttempts(key: string): void {
  attempts.delete(key);
}
