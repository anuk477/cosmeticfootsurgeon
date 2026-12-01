export const COOKIE_CONSENT_KEY = "cfs-cookie-consent";
export const COOKIE_CONSENT_SESSION_KEY = "cfs-cookie-consent-session";
export const CONSENT_LIFETIME_MS = 180 * 24 * 60 * 60 * 1000;
export type CookieCategory = "media" | "translation" | "analytics";
export type CookiePreferences = Record<CookieCategory, boolean>;
export type CookieConsent = { version: 1; savedAt: number; preferences: CookiePreferences };
export const rejectedPreferences: CookiePreferences = { media: false, translation: false, analytics: false };
export const acceptedPreferences: CookiePreferences = { media: true, translation: true, analytics: true };

export function parseCookieConsent(raw: string | null, now = Date.now()): CookieConsent | null {
  try {
    const value = JSON.parse(raw || "null");
    if (value?.version !== 1 || !Number.isFinite(value.savedAt) || value.savedAt > now || now - value.savedAt >= CONSENT_LIFETIME_MS) return null;
    if (!["media", "translation", "analytics"].every((key) => typeof value.preferences?.[key] === "boolean")) return null;
    return { version: 1, savedAt: value.savedAt, preferences: {
      media: value.preferences.media, translation: value.preferences.translation, analytics: value.preferences.analytics,
    } };
  } catch { return null; }
}

export function readCookieConsent(): CookieConsent | null {
  try {
    const fallback = window.sessionStorage.getItem(COOKIE_CONSENT_SESSION_KEY);
    if (fallback !== null) return parseCookieConsent(fallback);
  } catch { /* Continue with persistent storage if session storage is blocked. */ }
  try { return parseCookieConsent(window.localStorage.getItem(COOKIE_CONSENT_KEY)); }
  catch { return null; }
}
