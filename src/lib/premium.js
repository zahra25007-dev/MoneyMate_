// ============================================================
// premium.js — sistem kode premium tanpa backend
// Kode berubah otomatis setiap 2 bulan berdasarkan periode waktu.
// Kode lama otomatis expired, tidak perlu server/database.
// ============================================================

const SECRET_SALT = 'moneymate-recian-2026';

// Dapatkan periode saat ini (misal: "2026-P3" = periode ke-3 tahun 2026)
// Setiap tahun ada 6 periode (setiap 2 bulan)
export function getCurrentPeriod() {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth(); // 0-indexed
  const periodIndex = Math.floor(month / 2) + 1; // 1..6
  return `${year}-P${periodIndex}`;
}

// Dapatkan periode sebelumnya (untuk validasi)
export function getPreviousPeriod() {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const periodIndex = Math.floor(month / 2); // 0..5
  if (periodIndex === 0) {
    return `${year - 1}-P6`;
  }
  return `${year}-P${periodIndex}`;
}

// Simple deterministic hash (tidak butuh crypto library)
function simpleHash(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // convert to 32bit int
  }
  return Math.abs(hash);
}

// Generate kode untuk periode & tier tertentu
// Format: MMxx-xxxx (8 karakter uppercase)
function generateCodeForPeriod(period, tier) {
  const raw = `${SECRET_SALT}-${period}-${tier}`;
  const hash = simpleHash(raw);
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no confusing chars
  let code = '';
  let n = hash;
  for (let i = 0; i < 8; i++) {
    code += chars[n % chars.length];
    n = Math.floor(n / chars.length) + (i * 17 + 3);
  }
  return `${code.slice(0, 4)}-${code.slice(4)}`;
}

// Kode valid untuk periode ini
export function getValidCodes() {
  const period = getCurrentPeriod();
  return {
    premium: generateCodeForPeriod(period, 'premium'),
    pro: generateCodeForPeriod(period, 'pro'),
  };
}

// Validasi kode yang diinput user
// Returns: { valid: bool, tier: 'premium'|'pro'|null }
export function validateCode(inputCode) {
  const cleaned = inputCode.toUpperCase().replace(/[^A-Z0-9-]/g, '');
  const codes = getValidCodes();
  if (cleaned === codes.premium) return { valid: true, tier: 'premium' };
  if (cleaned === codes.pro) return { valid: true, tier: 'pro' };
  return { valid: false, tier: null };
}

// Simpan & baca status premium ke localStorage
const STORAGE_KEY = 'moneymate_premium_v2';

export function savePremiumStatus(tier, activationPeriod) {
  const data = { tier, activationPeriod, activatedAt: Date.now() };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function getPremiumStatus() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { tier: 'free', expired: false };
    const data = JSON.parse(raw);
    const currentPeriod = getCurrentPeriod();
    // Kode hanya valid untuk periode saat diaktivasi
    if (data.activationPeriod !== currentPeriod) {
      return { tier: 'free', expired: true };
    }
    return { tier: data.tier, expired: false };
  } catch {
    return { tier: 'free', expired: false };
  }
}

export function clearPremiumStatus() {
  localStorage.removeItem(STORAGE_KEY);
}

// Batas fitur per tier
export const TIER_LIMITS = {
  free: {
    maxTransactions: 30,
    maxGoals: 1,
    customBudget: false,
    themes: false,
    charts: false,
    exportCSV: false,
    badge: null,
  },
  premium: {
    maxTransactions: Infinity,
    maxGoals: 5,
    customBudget: true,
    themes: true,
    charts: true,
    exportCSV: false,
    badge: 'premium',
  },
  pro: {
    maxTransactions: Infinity,
    maxGoals: Infinity,
    customBudget: true,
    themes: true,
    charts: true,
    exportCSV: true,
    badge: 'pro',
  },
};
