import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { hasValidSession } from "./session";

/**
 * Vérification côté serveur utilisée par chaque page protégée et chaque
 * server action. Ne jamais se reposer uniquement sur le layout.
 */
export async function requireAdmin(): Promise<void> {
  if (!(await hasValidSession())) {
    redirect("/admin/login");
  }
}

/** IP du client, pour le rate limiting du login. */
export async function getClientIp(): Promise<string> {
  const store = await headers();
  const forwarded = store.get("x-forwarded-for");

  if (forwarded) {
    return forwarded.split(",")[0]!.trim();
  }

  return store.get("x-real-ip") ?? "unknown";
}
