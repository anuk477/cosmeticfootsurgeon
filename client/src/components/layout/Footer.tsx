import { useCookieConsent } from "@/components/CookieConsent";
import { clinicFooterText } from "@shared/site-seo";
import { Link } from "wouter";
import { Phone, Mail, MapPin, Instagram, Facebook, Youtube, Linkedin } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { pathSegment } from "@/lib/url";
import { trackEvent } from "@/lib/analytics";
import { treatmentNavigation } from "@/lib/treatment-navigation";

function TikTokIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64c.3 0 .59.05.86.13V9.4a6.33 6.33 0 0 0-1-.05A6.34 6.34 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43V8.05a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1.04-.48z" />
    </svg>
  );
}

function XIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

export function Footer() {
  const { openSettings } = useCookieConsent();
  const { data: settings = {} } = useQuery<Record<string, string>>({
    queryKey: ["/api/settings"],
    staleTime: Infinity,
  });

  const { data: treatments } = useQuery<{ id: string; title: string }[]>({
    queryKey: ["/api/treatments"],
    staleTime: Infinity,
  });

  const siteName = settings.site_name || "Cosmetic Foot Surgery";
  const tagline = settings.site_tagline || "The Harley Street Foot & Ankle Centre";
  const footerText =
    settings.footer_text ||
    clinicFooterText;
  const address = settings.contact_address || "25 Harley Street, London, W1G 9QW";
  const phone = settings.contact_phone || "0207 870 1076";
  const email = settings.contact_email || "jackie@foot-surgery.co.uk";
  const copyright = settings.footer_copyright || "J E Hargrave Ltd";
  const treatmentsHeading = settings.footer_treatments_heading || "Treatments";
  const contactHeading = settings.footer_contact_heading || "Contact";
  const rightsText = settings.footer_rights_text || "All rights reserved.";
  const privacyLabel = settings.footer_privacy_label || "Privacy Policy";
  const termsLabel = settings.footer_terms_label || "Terms of Service";
  const footerTreatments = treatments ?? treatmentNavigation;

  const safeUrl = (value?: string) => {
    const v = value?.trim();
    if (!v) return undefined;
    try {
      const parsed = new URL(v);
      if (parsed.protocol === "http:" || parsed.protocol === "https:") return v;
    } catch {
      return undefined;
    }
    return undefined;
  };

  const socials = [
    { name: "Instagram", href: safeUrl(settings.social_instagram), Icon: Instagram, testId: "link-instagram" },
    { name: "TikTok", href: safeUrl(settings.social_tiktok), Icon: TikTokIcon, testId: "link-tiktok" },
    { name: "Facebook", href: safeUrl(settings.social_facebook), Icon: Facebook, testId: "link-facebook" },
    { name: "YouTube", href: safeUrl(settings.social_youtube), Icon: Youtube, testId: "link-youtube" },
    { name: "X", href: safeUrl(settings.social_x), Icon: XIcon, testId: "link-x" },
    { name: "LinkedIn", href: safeUrl(settings.social_linkedin), Icon: Linkedin, testId: "link-linkedin" },
  ].filter((s) => s.href);
  const hasSocial = socials.length > 0;

  return (
    <footer className="bg-slate-50 border-t border-border pt-16 pb-8">
      <div className="container px-4 md:px-6 mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-12 mb-12">
          <div className="md:col-span-2 space-y-4">
            <div>
              <h3 className="font-serif text-2xl text-primary" data-testid="text-footer-brand">{siteName}</h3>
              <p className="text-xs uppercase tracking-widest text-muted-foreground" data-testid="text-footer-tagline">{tagline}</p>
            </div>
            <p className="text-muted-foreground max-w-sm" data-testid="text-footer-description">
              {footerText}
            </p>
            {hasSocial && (
              <div className="flex items-center gap-3 pt-2 flex-wrap">
                {socials.map(({ name, href, Icon, testId }) => (
                  <a
                    key={name}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={name}
                    data-testid={testId}
                    onClick={() => trackEvent("social_click", { network: name.toLowerCase(), placement: "footer" })}
                    className="flex items-center justify-center w-10 h-10 rounded-full border border-border text-primary hover:bg-primary hover:text-white transition-colors"
                  >
                    <Icon className="w-5 h-5" />
                  </a>
                ))}
              </div>
            )}
          </div>
          
          <div className="md:col-span-2">
            <h4 className="font-semibold mb-4 text-primary">{treatmentsHeading}</h4>
            <ul className="grid grid-cols-1 gap-x-8 gap-y-1 text-sm text-muted-foreground sm:auto-rows-fr sm:grid-cols-2" data-testid="footer-treatments">
              {footerTreatments.map((t) => (
                <li key={t.id} className="min-w-0">
                  <Link href={`/treatment/${pathSegment(t.id)}`} className="block h-full min-h-11 rounded-sm py-2 leading-5 hover:text-primary transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary" data-testid={`link-footer-treatment-${t.id}`}>
                    {t.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          
          <div>
            <h4 className="font-semibold mb-4 text-primary">{contactHeading}</h4>
            <address className="not-italic text-sm text-muted-foreground space-y-3">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 mt-0.5 text-primary" />
                <p data-testid="text-footer-address">{address}</p>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-primary" />
                <a href={`tel:${phone.replace(/\s+/g, "")}`} onClick={() => trackEvent("contact_click", { channel: "phone", placement: "footer" })} className="hover:text-primary" data-testid="link-footer-phone">{phone}</a>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-primary" />
                <a href={`mailto:${email}`} onClick={() => trackEvent("contact_click", { channel: "email", placement: "footer" })} className="hover:text-primary" data-testid="link-footer-email">{email}</a>
              </div>
            </address>
          </div>
        </div>
        
        <div className="border-t border-border pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-muted-foreground">
          <p data-testid="text-footer-copyright">&copy; {new Date().getFullYear()} {copyright}. {rightsText}</p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link href="/privacy-policy" className="hover:text-primary hover:underline" data-testid="link-privacy-policy">{privacyLabel}</Link>
            <Link href="/terms-of-service" className="hover:text-primary hover:underline" data-testid="link-terms-of-service">{termsLabel}</Link>
            <button type="button" onClick={openSettings} className="hover:text-primary hover:underline" data-testid="button-cookie-settings">Cookie settings</button>
          </div>
        </div>
      </div>
    </footer>
  );
}
