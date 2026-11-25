import bcrypt from "bcryptjs";

export function isAdminConfigured(): boolean {
  return Boolean(process.env.ADMIN_PASSWORD_HASH?.trim());
}

export async function verifyAdminPassword(password: string): Promise<boolean> {
  const hash = process.env.ADMIN_PASSWORD_HASH?.trim();

  if (!hash) {
    return false;
  }

  return bcrypt.compare(password, hash);
}
