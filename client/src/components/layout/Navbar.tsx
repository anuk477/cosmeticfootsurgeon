import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Phone, Menu, Mail, ChevronDown, Instagram } from "lucide-react";
import { useState, useEffect } from "react";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { LanguageSwitcher } from "./LanguageSwitcher";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from "@/components/ui/navigation-menu";
import { useQuery } from "@tanstack/react-query";
import { cn } from "@/lib/utils";
import React from "react";
import { useSiteSettings } from "@/hooks/use-settings";
import { pathSegment } from "@/lib/url";
import { trackEvent } from "@/lib/analytics";
import { treatmentDropdownNavigation } from "@/lib/treatment-navigation";

function NavbarSocialLinks({ mobile = false }: { mobile?: boolean }) {
  const linkClass = cn("relative flex h-11 shrink-0 items-center justify-center rounded-full text-primary transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary", mobile ? "w-11 border border-primary/15 bg-accent/50 hover:bg-accent" : "w-5 after:absolute after:inset-y-0 after:-inset-x-3 after:rounded-full after:transition-colors hover:after:bg-accent");
  return (
    <div className={cn("flex items-center", mobile ? "gap-1" : "gap-4 2xl:gap-6")} aria-label="Social profiles">
      <a href="https://www.instagram.com/cosmeticfootsurgery" target="_blank" rel="noopener noreferrer" aria-label="Instagram (opens in a new tab)" className={linkClass}>
        <Instagram className="relative z-10 h-5 w-5" aria-hidden="true" />
      </a>
      <a href="https://www.tiktok.com/@cosmeticfootsurgery" target="_blank" rel="noopener noreferrer" aria-label="TikTok (opens in a new tab)" className={linkClass}>
        <svg viewBox="0 0 24 24" fill="currentColor" className="relative z-10 h-5 w-5" aria-hidden="true">
          <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64c.3 0 .59.05.86.13V9.4a6.33 6.33 0 0 0-1-.05A6.34 6.34 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43V8.05a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1.04-.48z" />
        </svg>
      </a>
    </div>
  );
}

export function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [location] = useLocation();
  const settings = useSiteSettings();

  const siteName = settings.site_name || "Cosmetic Foot Surgery";
  const tagline = settings.site_tagline || "The Harley Street Foot & Ankle Centre";
  const phone = settings.contact_phone || "0207 870 1076";
  const phoneHref = `tel:${phone.trim().replace(/^(\+\d+)\s*\(0\)/, "$1").replace(/[^\d+]/g, "")}`;
  const email = settings.contact_email || "jackie@foot-surgery.co.uk";
  const ctaText = settings.nav_cta_text || "Book Consultation";
  const homeLabel = settings.nav_home_label || "Home";
  const treatmentsLabel = settings.nav_treatments_label || "Treatments";
  const teamLabel = settings.nav_team_label || "Our Team";
  const videosLabel = settings.nav_videos_label || "Videos";
  const contactLabel = settings.nav_contact_label || "Contact";

  const { data: cmsTreatments = [] } = useQuery<{ id: string; shortDescription: string }[]>({
    queryKey: ["/api/treatments"],
    staleTime: Infinity,
  });
  const treatments = treatmentDropdownNavigation.map((treatment) => ({
    ...treatment,
    shortDescription: cmsTreatments.find((item) => item.id === treatment.id)?.shortDescription,
  }));

  const { data: pages = [] } = useQuery<any[]>({
    queryKey: ["/api/pages"],
    staleTime: Infinity,
  });
  const navPages = pages.filter((p: any) => p.showInNav);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const midPoint = Math.ceil(treatments.length / 2);
  const trackHeaderContact = (channel: "phone" | "email") => {
    const placement = window.matchMedia("(min-width: 80rem)").matches ? "navbar_desktop" : "navbar_mobile";
    trackEvent("contact_click", { channel, placement });
  };

  return (
    <nav
      className={`sticky top-0 z-50 w-full transition-all duration-300 ${
        isScrolled ? "bg-white/95 backdrop-blur-md border-b border-border/40 shadow-sm" : "bg-transparent"
      }`}
    >
      <div className="bg-primary text-white" data-testid="header-contact-banner">
        <div className="container mx-auto flex flex-wrap items-center justify-center gap-x-4 gap-y-1 px-4 py-2 text-xs xl:gap-x-6 xl:text-sm">
          <a href={phoneHref} onClick={() => trackHeaderContact("phone")} className="flex items-center gap-1.5 hover:opacity-80 transition-opacity" data-testid="link-mobile-header-phone">
            <Phone size={12} />
            <span>{phone}</span>
          </a>
          <a href={`mailto:${email}`} onClick={() => trackHeaderContact("email")} className="flex items-center gap-1.5 min-w-0 hover:opacity-80 transition-opacity" data-testid="link-mobile-header-email">
            <Mail size={12} className="shrink-0" />
            <span className="truncate">{email}</span>
          </a>
        </div>
      </div>
      <div className="mx-auto grid w-full max-w-[1680px] min-h-20 grid-cols-[2.75rem_minmax(0,1fr)_2.75rem] items-center gap-2 px-4 py-3 md:px-6 xl:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] xl:gap-4">
        <Link href="/" className="relative col-start-2 row-start-1 flex min-w-0 flex-col items-center text-center xl:col-start-1 xl:justify-self-start">
          <span className="font-serif text-lg font-semibold sm:text-2xl text-primary tracking-tight leading-none" data-testid="text-brand-name">
            {siteName}
          </span>
          <span className="mt-1 text-[9px] uppercase tracking-wider text-muted-foreground sm:text-[10px] sm:tracking-widest" data-testid="text-brand-tagline">
            {tagline}
          </span>
        </Link>

        <div className="col-start-2 row-start-1 hidden min-w-0 items-center justify-center xl:flex">
          <NavigationMenu>
            <NavigationMenuList className="flex-nowrap justify-center gap-1">
              <NavigationMenuItem>
                <Link href="/" className={cn(navigationMenuTriggerStyle(), location === "/" && "text-primary bg-accent/50")}>
                  {homeLabel}
                </Link>
              </NavigationMenuItem>

              <NavigationMenuItem>
                <NavigationMenuTrigger className={cn(location.startsWith("/treatment") && "text-primary bg-accent/50")}>
                  {treatmentsLabel}
                </NavigationMenuTrigger>
                <NavigationMenuContent>
                  <div
                    className="grid w-[720px] max-w-[calc(100vw-2rem)] grid-flow-col grid-cols-2 gap-x-4 gap-y-1 p-3 max-h-[calc(100dvh-9rem)] overflow-y-auto bg-white"
                    style={{ gridTemplateRows: `repeat(${midPoint}, auto)` }}
                    data-testid="treatment-dropdown"
                  >
                    {treatments.map((t) => (
                      <ListItem key={t.id} title={t.title} href={`/treatment/${pathSegment(t.id)}`}>
                        {t.shortDescription}
                      </ListItem>
                    ))}
                  </div>
                </NavigationMenuContent>
              </NavigationMenuItem>

              <NavigationMenuItem>
                <Link href="/about" className={cn(navigationMenuTriggerStyle(), location === "/about" && "text-primary bg-accent/50")}>
                  {teamLabel}
                </Link>
              </NavigationMenuItem>

              <NavigationMenuItem>
                <Link href="/videos" className={cn(navigationMenuTriggerStyle(), location === "/videos" && "text-primary bg-accent/50")}>
                  {videosLabel}
                </Link>
              </NavigationMenuItem>

              {navPages.map((p: any) => (
                <NavigationMenuItem key={p.id}>
                  <Link
                    href={`/${p.id}`}
                    className={cn(navigationMenuTriggerStyle(), location === `/${p.id}` && "text-primary bg-accent/50")}
                    data-testid={`link-nav-page-${p.id}`}
                  >
                    {p.title}
                  </Link>
                </NavigationMenuItem>
              ))}

              <NavigationMenuItem>
                <Link href="/contact" className={cn(navigationMenuTriggerStyle(), location === "/contact" && "text-primary bg-accent/50")}>
                  {contactLabel}
                </Link>
              </NavigationMenuItem>
            </NavigationMenuList>
          </NavigationMenu>
        </div>

        <div className="col-start-3 row-start-1 flex flex-nowrap items-center justify-end gap-4 2xl:gap-6">
          <a href={phoneHref} onClick={() => trackEvent("contact_click", { channel: "phone", placement: "navbar_desktop" })} className="hidden min-h-11 min-[1600px]:flex items-center justify-center gap-2 whitespace-nowrap text-sm font-medium text-primary hover:text-primary/80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">
            <Phone size={16} aria-hidden="true" />
            <span data-testid="text-nav-phone">{phone}</span>
          </a>
          <div className="hidden xl:flex">
            <NavbarSocialLinks />
          </div>
          <div className="hidden xl:flex">
            <LanguageSwitcher />
          </div>
          <Button asChild className="hidden h-11 shrink-0 items-center justify-center bg-primary px-5 py-0 text-center font-serif leading-none text-white hover:bg-primary/90 xl:inline-flex" data-testid="button-nav-cta">
            <Link href="/contact" onClick={() => trackEvent("consultation_cta_click", { placement: "navbar_desktop" })}>
              <span className="relative -top-px leading-none">{ctaText}</span>
            </Link>
          </Button>

          <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-11 w-11 xl:hidden"
                aria-label="Open menu"
              >
                <Menu className="h-6 w-6" aria-hidden="true" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[min(88vw,360px)] overflow-y-auto" aria-describedby={undefined}>
              <SheetTitle className="sr-only">Navigation menu</SheetTitle>
              <div className="flex flex-col gap-1 mt-8">
                <Link href="/" className="flex min-h-11 items-center text-lg font-medium hover:text-primary">{homeLabel}</Link>

                <Collapsible>
                  <CollapsibleTrigger className="group flex min-h-11 w-full items-center justify-between gap-3 text-left text-lg font-medium hover:text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary rounded-sm">
                    {treatmentsLabel}
                    <ChevronDown className="h-5 w-5 shrink-0 transition-transform motion-reduce:transition-none group-data-[state=open]:rotate-180" aria-hidden="true" />
                  </CollapsibleTrigger>
                  <CollapsibleContent className="mobile-treatment-list">
                    <div className="grid grid-cols-1 border-l border-border pl-3 my-2">
                    {treatments.map((t: any) => (
                      <Link key={t.id} href={`/treatment/${pathSegment(t.id)}`} onClick={() => setIsMobileMenuOpen(false)} className="text-sm text-muted-foreground hover:text-primary min-h-11 py-2 flex items-center">
                        {t.title}
                      </Link>
                    ))}
                    </div>
                  </CollapsibleContent>
                </Collapsible>

                <Link href="/about" className="flex min-h-11 items-center text-lg font-medium hover:text-primary">{teamLabel}</Link>
                <Link href="/videos" className="flex min-h-11 items-center text-lg font-medium hover:text-primary">{videosLabel}</Link>
                {navPages.map((p: any) => (
                  <Link
                    key={p.id}
                    href={`/${p.id}`}
                    className="flex min-h-11 items-center text-lg font-medium hover:text-primary"
                    data-testid={`link-mobile-page-${p.id}`}
                  >
                    {p.title}
                  </Link>
                ))}
                <Link href="/contact" className="flex min-h-11 items-center text-lg font-medium hover:text-primary">{contactLabel}</Link>

                <div className="mt-4 border-t border-border pt-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <LanguageSwitcher />
                    <NavbarSocialLinks mobile />
                  </div>
                  <a href={phoneHref} onClick={() => trackEvent("contact_click", { channel: "phone", placement: "navbar_mobile_menu" })} className="flex min-h-11 items-center gap-2 text-sm font-medium text-primary hover:text-primary/80">
                    <Phone size={16} aria-hidden="true" />
                    <span>{phone}</span>
                  </a>
                <Button asChild className="h-11 w-full items-center justify-center bg-primary px-4 py-0 text-center font-serif leading-none text-white hover:bg-primary/90">
                  <Link href="/contact" onClick={() => { setIsMobileMenuOpen(false); trackEvent("consultation_cta_click", { placement: "navbar_mobile" }); }}>
                    <span className="relative -top-px leading-none">{ctaText}</span>
                  </Link>
                </Button>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </nav>
  );
}

const ListItem = React.forwardRef<
  HTMLDivElement,
  { title: string; href: string; children?: React.ReactNode; className?: string }
>(({ className, title, children, href }, ref) => (
  <NavigationMenuLink asChild>
  <Link href={href} className={cn(
    "block min-w-0 select-none space-y-1 rounded-md p-2.5 no-underline outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:bg-accent focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary",
    className
  )}>
    <div ref={ref} className="text-sm font-medium leading-5">{title}</div>
    {children && <p className="whitespace-normal break-words text-xs leading-4 text-muted-foreground">{children}</p>}
  </Link>
  </NavigationMenuLink>
))
ListItem.displayName = "ListItem";
