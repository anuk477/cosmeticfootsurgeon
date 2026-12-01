import { siteHtml } from "@/lib/preview";
import { pageSeo, londonConsultationContent } from "@shared/site-seo";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { motion } from "framer-motion";
import { Separator } from "@/components/ui/separator";
import { useSiteSettings } from "@/hooks/use-settings";
import { usePageMeta } from "@/hooks/use-page-meta";

export default function About() {
  const settings = useSiteSettings();
  usePageMeta(
    settings.seo_about_title || pageSeo.about.title,
    settings.seo_about_description || pageSeo.about.description,
  );

  const title = settings.about_title || "Our Team";
  const intro =
    settings.about_intro ||
    pageSeo.about.intro;
  const content = settings.about_content || "";
  const teamContent = (settings.about_team_content || "").replace(/<img\b[^>]*>/gi, "");

  return (
    <div className="min-h-screen bg-background font-sans">
      <Navbar />
      <main>
        {/* Hero Section */}
        <section className="bg-primary py-8 md:py-10 text-primary-foreground">
          <div className="container mx-auto px-4 md:px-6 text-center">
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-3xl md:text-4xl font-serif leading-tight text-primary-foreground text-balance mb-3"
              data-testid="text-about-title"
            >
              {title}
            </motion.h1>
            <p className="text-base md:text-lg leading-relaxed text-primary-foreground/90 text-balance max-w-5xl mx-auto" data-testid="text-about-intro">
              {intro}
            </p>
          </div>
        </section>

        {/* Content Section */}
        <section className="py-12 md:py-14">
          <div className="mx-auto w-full max-w-7xl px-4 md:px-8">
            <div
              className="prose prose-lg prose-slate max-w-none prose-headings:font-serif prose-headings:text-primary prose-blockquote:bg-secondary/30 prose-blockquote:rounded-xl prose-blockquote:border-secondary prose-blockquote:py-4 prose-blockquote:px-6 prose-blockquote:not-italic"
              dangerouslySetInnerHTML={{ __html: siteHtml(content) }}
              data-testid="text-about-content"
            />

            {teamContent && (
              <>
                <Separator className="my-12" />
                <div
                  className="prose prose-lg prose-slate max-w-none prose-headings:font-serif prose-headings:text-primary"
                  dangerouslySetInnerHTML={{ __html: siteHtml(teamContent) }}
                  data-testid="text-about-team"
                />
              </>
            )}
            <div className="prose prose-lg prose-slate mt-12 max-w-none prose-headings:font-serif prose-headings:text-primary prose-a:text-primary" dangerouslySetInnerHTML={{ __html: siteHtml(londonConsultationContent) }} />
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
