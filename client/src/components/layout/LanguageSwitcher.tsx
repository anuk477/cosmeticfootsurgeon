import { useCookieConsent } from "@/components/CookieConsent";
import { useEffect, useState } from "react";
import { Globe, Check } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

const LANGUAGES = [
  { code: "en", label: "English" },
  { code: "fr", label: "Français" },
  { code: "de", label: "Deutsch" },
  { code: "es", label: "Español" },
  { code: "it", label: "Italiano" },
  { code: "ar", label: "العربية" },
  { code: "ru", label: "Русский" },
  { code: "zh-CN", label: "中文" },
];

const INCLUDED = LANGUAGES.map((l) => l.code).join(",");

declare global {
  interface Window {
    googleTranslateElementInit?: () => void;
    google?: any;
  }
}

function loadGoogleTranslate() {
  if (document.getElementById("google-translate-script")) return;

  window.googleTranslateElementInit = () => {
    if (window.google?.translate?.TranslateElement) {
      new window.google.translate.TranslateElement(
        {
          pageLanguage: "en",
          includedLanguages: INCLUDED,
          autoDisplay: false,
        },
        "google_translate_element",
      );
    }
  };

  const script = document.createElement("script");
  script.id = "google-translate-script";
  script.src =
    "//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
  document.body.appendChild(script);
}

function getCurrentLang(): string {
  const match = document.cookie.match(/googtrans=\/[^/]*\/([^;]+)/);
  if (match && match[1]) {
    const decoded = decodeURIComponent(match[1]);
    if (LANGUAGES.some((l) => l.code === decoded)) return decoded;
  }
  return "en";
}

function setLanguage(lang: string) {
  const host = window.location.hostname;
  const clear = (domain?: string) => {
    document.cookie = `googtrans=;path=/;${domain ? `domain=${domain};` : ""}expires=Thu, 01 Jan 1970 00:00:00 GMT`;
  };
  const set = (value: string, domain?: string) => {
    document.cookie = `googtrans=${value};path=/;${domain ? `domain=${domain};` : ""}`;
  };

  clear();
  clear(`.${host}`);

  if (lang !== "en") {
    const value = `/en/${lang}`;
    set(value);
    set(value, `.${host}`);
  }
  window.location.reload();
}

export function LanguageSwitcher({ className }: { className?: string }) {
  const [current, setCurrent] = useState("en");
  const { preferences, openSettings } = useCookieConsent();

  useEffect(() => {
    if (preferences.translation) {
      loadGoogleTranslate();
      setCurrent(getCurrentLang());
    } else setCurrent("en");
  }, [preferences.translation]);

  const currentLabel =
    LANGUAGES.find((l) => l.code === current)?.label ?? "English";

  return (
    <>
      <div id="google_translate_element" aria-hidden="true" />
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            data-testid="button-language-switcher"
            aria-label="Choose language"
            className={cn(
              "flex min-h-11 items-center gap-2 text-sm font-medium text-primary hover:text-primary/80 transition-colors notranslate",
              className,
            )}
          >
            <Globe size={16} aria-hidden="true" />
            <span>{currentLabel}</span>
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="notranslate min-w-[160px]">
          {LANGUAGES.map((lang) => (
            <DropdownMenuItem
              key={lang.code}
              data-testid={`option-language-${lang.code}`}
              onClick={() => { if (lang.code !== "en" && !preferences.translation) openSettings(); else setLanguage(lang.code); }}
              className="flex min-h-11 items-center justify-between cursor-pointer"
            >
              <span>{lang.label}</span>
              {current === lang.code && (
                <Check size={15} className="text-primary" />
              )}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
}
