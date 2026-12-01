import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { Link } from "wouter";
import { Cookie, X } from "lucide-react";
import {
  COOKIE_CONSENT_KEY, COOKIE_CONSENT_SESSION_KEY, CONSENT_LIFETIME_MS, acceptedPreferences, rejectedPreferences,
  readCookieConsent, type CookieConsent, type CookiePreferences,
} from "@shared/cookie-consent";

const CookieContext = createContext<{
  preferences: CookiePreferences; openSettings(): void;
} | null>(null);

export function useCookieConsent() {
  const context = useContext(CookieContext);
  if (!context) throw new Error("CookieConsentProvider is required");
  return context;
}

function clearTranslationCookie() {
  const host = window.location.hostname;
  const domains = ["", host, `.${host}`];
  const parts = host.split(".");
  if (parts.length > 2) domains.push(`.${parts.slice(1).join(".")}`);
  for (const domain of domains) {
    document.cookie = `googtrans=;path=/;max-age=0;${domain ? `domain=${domain};` : ""}SameSite=Lax`;
  }
}

export function CookieConsentProvider({ children }: { children: ReactNode }) {
  const [consent, setConsent] = useState<CookieConsent | null>(readCookieConsent);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [customising, setCustomising] = useState(false);
  const [draft, setDraft] = useState<CookiePreferences>(rejectedPreferences);
  const [storageUnavailable, setStorageUnavailable] = useState(false);
  const preferences = consent?.preferences ?? rejectedPreferences;
  const visible = !consent || settingsOpen;

  useEffect(() => {
    const refresh = () => {
      const next = readCookieConsent();
      const revoked = consent && Object.keys(consent.preferences).some((key) =>
        consent.preferences[key as keyof CookiePreferences] && !next?.preferences[key as keyof CookiePreferences]);
      if (revoked) {
        clearTranslationCookie();
        window.location.reload();
      } else setConsent(next);
    };
    const onStorage = (event: StorageEvent) => { if (event.key === COOKIE_CONSENT_KEY || event.key === COOKIE_CONSENT_SESSION_KEY || event.key === null) refresh(); };
    window.addEventListener("storage", onStorage);
    // Revalidate expiry even when a visitor leaves the page open for days.
    const timeout = consent ? window.setTimeout(refresh, Math.min(
      Math.max(0, consent.savedAt + CONSENT_LIFETIME_MS - Date.now()), 2_147_483_647,
    )) : undefined;
    return () => {
      window.removeEventListener("storage", onStorage);
      if (timeout !== undefined) window.clearTimeout(timeout);
    };
  }, [consent]);

  const openSettings = () => {
    setDraft({ ...preferences });
    setCustomising(false);
    setSettingsOpen(true);
  };

  const save = (next: CookiePreferences) => {
    const record: CookieConsent = { version: 1, savedAt: Date.now(), preferences: { ...next } };
    const revoked = Object.keys(preferences).some((key) => preferences[key as keyof CookiePreferences] && !next[key as keyof CookiePreferences]);
    let safeToReload = true;
    try {
      window.localStorage.setItem(COOKIE_CONSENT_KEY, JSON.stringify(record));
      try { window.sessionStorage.removeItem(COOKIE_CONSENT_SESSION_KEY); } catch { /* Optional fallback cleanup. */ }
    } catch {
      setStorageUnavailable(true);
      try { window.sessionStorage.setItem(COOKIE_CONSENT_SESSION_KEY, JSON.stringify(record)); }
      catch { safeToReload = readCookieConsent() === null; }
    }
    setConsent(record);
    setSettingsOpen(false);
    setCustomising(false);
    if (!next.translation) clearTranslationCookie();
    // Remove already-running third-party scripts as well as their embeds.
    if (revoked && safeToReload) window.location.reload();
    else if (revoked) {
      // If both storage APIs reject writes, retain the in-memory rejection
      // instead of reloading an old persisted acceptance.
      document.querySelectorAll('script[src="https://www.tiktok.com/embed.js"], script[src="https://www.instagram.com/embed.js"], #google-translate-script').forEach((element) => element.remove());
      document.getElementById("google_translate_element")?.replaceChildren();
      document.querySelectorAll(".skiptranslate iframe").forEach((element) => element.remove());
    }
  };

  const choiceButton = "min-h-11 min-w-[215px] rounded-lg border border-primary bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

  return (
    <CookieContext.Provider value={{ preferences, openSettings }}>
      {children}
      {visible && (
        <aside role="region" aria-labelledby="cookie-banner-title" className="fixed inset-x-0 bottom-0 z-[100] max-h-[85dvh] overflow-y-auto border-t border-primary/20 bg-[#F1ECE4] px-4 py-5 shadow-[0_-8px_32px_rgba(0,0,0,0.12)] md:px-6" data-testid="cookie-banner">
          <div className="relative mx-auto max-w-6xl">
            {consent && <button type="button" aria-label="Close cookie settings" onClick={() => setSettingsOpen(false)} className="absolute right-0 top-0 rounded-md p-2 text-primary hover:bg-primary/10"><X size={20} aria-hidden="true" /></button>}
            <div className="flex items-center gap-2 pr-10">
              <Cookie size={22} className="shrink-0 text-primary" aria-hidden="true" />
              <h2 id="cookie-banner-title" className="font-serif text-xl text-primary">Your privacy, your choice</h2>
            </div>
            <p className="mt-2 max-w-4xl text-sm leading-relaxed text-foreground">
              We use essential storage to keep the site working and remember your choice. These controls cover YouTube, Google Maps, translation and analytics, which stay off until you allow them. TikTok and Instagram load automatically, independently of these choices, and may use their own cookies and receive information about your visit.
              {" "}<Link href="/privacy-policy" className="font-medium text-primary underline underline-offset-4">Privacy &amp; cookie information</Link>.
            </p>
            {customising && (
              <fieldset className="mt-4 grid gap-3 rounded-lg border border-primary/15 bg-white/60 p-4 text-sm md:grid-cols-3">
                <legend className="px-1 font-semibold text-primary">Optional preferences</legend>
                {([
                  ["media", "YouTube & maps", "YouTube videos and Google Maps. TikTok and Instagram load independently."],
                  ["translation", "Translation", "Google Translate and your language preference."],
                  ["analytics", "Analytics", "Optional measurement of website use; no health details."],
                ] as const).map(([key, label, description]) => (
                  <label key={key} className="flex items-start gap-3">
                    <input type="checkbox" checked={draft[key]} onChange={(event) => setDraft({ ...draft, [key]: event.target.checked })} className="mt-1 h-4 w-4 shrink-0 accent-primary" />
                    <span><span className="block font-semibold">{label}</span><span className="text-muted-foreground">{description}</span></span>
                  </label>
                ))}
                <p className="text-xs text-muted-foreground md:col-span-3">Essential storage is always on. Your choice is remembered for 6 months. Change it anytime using Cookie settings in the footer.</p>
              </fieldset>
            )}
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button type="button" onClick={() => save(rejectedPreferences)} className={choiceButton}>Reject optional cookies</button>
              <button type="button" onClick={() => save(acceptedPreferences)} className={choiceButton}>Accept optional cookies</button>
              {customising ? (
                <button type="button" onClick={() => save(draft)} className="min-h-11 rounded-lg border border-primary px-5 py-2.5 text-sm font-semibold text-primary hover:bg-primary/5">Save preferences</button>
              ) : (
                <button type="button" onClick={() => { setDraft({ ...preferences }); setCustomising(true); }} className="min-h-11 px-2 text-sm font-medium text-primary underline underline-offset-4">Customise choices</button>
              )}
            </div>
          </div>
        </aside>
      )}
      {storageUnavailable && !visible && <p role="status" className="fixed bottom-3 left-3 z-[100] max-w-sm rounded-lg border border-border bg-white p-3 text-xs shadow-lg">Your browser could not save this choice. It applies to this visit; you may be asked again next time.</p>}
    </CookieContext.Provider>
  );
}

export function ConsentGate({ children, label, className = "" }: { children: ReactNode; label: string; className?: string }) {
  const { preferences, openSettings } = useCookieConsent();
  if (preferences.media) return children;
  return (
    <div className={`flex min-h-48 flex-col items-center justify-center gap-3 rounded-lg bg-secondary/30 p-6 text-center ${className}`}>
      <p className="text-sm text-muted-foreground">{label} is paused until you allow optional media cookies.</p>
      <button type="button" onClick={openSettings} className="min-h-11 rounded-lg border border-primary px-4 py-2 text-sm font-medium text-primary hover:bg-primary/5">Cookie settings</button>
    </div>
  );
}
