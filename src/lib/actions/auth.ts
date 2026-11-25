"use server";

import { redirect } from "next/navigation";

import { getClientIp } from "@/lib/auth/guard";
import { isAdminConfigured, verifyAdminPassword } from "@/lib/auth/password";
import {
  checkLoginRateLimit,
  clearLoginAttempts,
  registerFailedLogin,
} from "@/lib/auth/rate-limit";
import { createSession, destroySession } from "@/lib/auth/session";
import { hasValidSession } from "@/lib/auth/session";

export async function loginAction(formData: FormData): Promise<void> {
  const password = String(formData.get("password") ?? "");

  if (!isAdminConfigured()) {
    redirect("/admin/login?erreur=admin-non-configure");
  }

  const ip = await getClientIp();
  const limit = checkLoginRateLimit(ip);

  if (!limit.allowed) {
    redirect("/admin/login?erreur=trop-de-tentatives");
  }

  if (password.length === 0) {
    redirect("/admin/login?erreur=mdp-requis");
  }

  const valid = await verifyAdminPassword(password);

  if (!valid) {
    registerFailedLogin(ip);
    redirect("/admin/login?erreur=identifiants");
  }

  clearLoginAttempts(ip);
  await createSession();
  redirect("/admin");
}

export async function logoutAction(): Promise<void> {
  await destroySession();
  redirect("/admin/login");
}

export async function redirectIfAuthenticated(): Promise<void> {
  if (await hasValidSession()) {
    redirect("/admin");
  }
}
