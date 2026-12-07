/**
 * Konfigurasi Akses Portal Operator / Admin SLive.
 * Ubah VITE_OPERATOR_PIN pada file .env atau ganti nilai fallback di bawah sebelum rilis produksi.
 */
export const OPERATOR_CONFIG = {
  defaultPin: (import.meta.env.VITE_OPERATOR_PIN as string | undefined)?.trim() || '202600',
  targetUmkmPilot: 1000,
  organizationName: 'PT Media Samudera Kepri',
} as const;

export function verifyOperatorPin(inputPin: string): boolean {
  return inputPin.trim() === OPERATOR_CONFIG.defaultPin;
}
