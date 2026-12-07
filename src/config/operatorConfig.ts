/**
 * Konfigurasi Akses Khusus Admin SLive.
 * Hanya akun dengan email admin@smessaging.web.id yang diizinkan mengakses Panel Admin (/admin).
 */
export const ADMIN_EMAIL = 'admin@smessaging.web.id';

export const OPERATOR_CONFIG = {
  adminEmail: ADMIN_EMAIL,
  targetUmkmPilot: 1000,
  organizationName: 'PT Media Samudera Kepri',
} as const;

export function isAdminEmail(email?: string | null): boolean {
  return (email ?? '').trim().toLowerCase() === ADMIN_EMAIL;
}

export function isAdminUser(
  user?: { role?: string; contact?: string } | null
): boolean {
  return Boolean(user && user.role === 'admin' && isAdminEmail(user.contact));
}
