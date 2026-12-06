import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { Link } from "wouter";
import heroBg from "@/assets/hero-bg.png";
import { useSiteSettings } from "@/hooks/use-settings";
import { trackEvent } from "@/lib/analytics";

import { homeSeo } from "@shared/home-content";

export function Hero() {
  const settings = useSiteSettings();

  const badge = settings.home_hero_badge || "The UK’s Premier Centre";
  const title = settings.home_hero_title || homeSeo.heading;
  const subtitle =
    settings.home_hero_subtitle ||
    homeSeo.subtitle;
  const primaryCta = settings.home_cta_text || "Book Free Consultation";
  const secondaryCta = settings.home_cta_secondary || "View Treatments";

  const lines = title.split("\n").filter((l) => l.trim() !== "");

  return (
    <section className="relative min-h-[600px] py-12 md:h-[80vh] md:py-0 w-full overflow-hidden flex items-center">
      {/* Background Image with Overlay */}
      <div className="absolute inset-0 z-0">
        <img 
          src={heroBg} 
          alt=""
          fetchPriority="high" 
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-white/90 md:bg-transparent md:bg-gradient-to-r md:from-white/90 md:via-white/70 md:to-transparent" />
      </div>

      <div className="container relative z-10 px-4 md:px-6 mx-auto">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="max-w-2xl"
        >
          <span className="inline-block mb-4 px-3 py-1 rounded-full bg-secondary text-primary text-xs font-semibold tracking-wider uppercase" data-testid="text-hero-badge">
            {badge}
          </span>
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-serif text-primary mb-6 leading-[1.1]" data-testid="text-hero-title">
            {lines.map((line, i) => (
              <span key={i}>
                {i > 0 && <br />}
                {i === lines.length - 1 && lines.length > 1 ? (
                  <span className="text-primary/80 italic">{line}</span>
                ) : (
                  line
                )}
              </span>
            ))}
          </h1>
          <p className="text-lg md:text-xl text-slate-700 md:text-muted-foreground mb-8 max-w-lg leading-relaxed" data-testid="text-hero-subtitle">
            {subtitle}
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <Link href="/contact" onClick={() => trackEvent("consultation_cta_click", { placement: "home_hero" })}>
              <Button size="lg" className="bg-primary text-white hover:bg-primary/90 text-lg px-8 h-12 font-serif rounded-full shadow-lg hover:shadow-xl transition-all" data-testid="button-hero-primary">
                {primaryCta}
              </Button>
            </Link>
            <a href="#procedures">
              <Button variant="outline" size="lg" className="border-primary text-primary hover:bg-primary/5 text-lg px-8 h-12 font-serif rounded-full" data-testid="button-hero-secondary">
                {secondaryCta}
              </Button>
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
