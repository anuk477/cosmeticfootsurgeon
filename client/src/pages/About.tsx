import { siteAsset, siteHtml } from "@/lib/preview";
import { pageSeo } from "@shared/site-seo";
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
            <div className="grid items-center gap-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-8">
              <div
                className="prose prose-lg prose-slate min-w-0 max-w-none prose-headings:font-serif prose-headings:text-primary prose-blockquote:bg-secondary/30 prose-blockquote:rounded-xl prose-blockquote:border-secondary prose-blockquote:py-4 prose-blockquote:px-6 prose-blockquote:not-italic"
                dangerouslySetInnerHTML={{ __html: siteHtml(content) }}
                data-testid="text-about-content"
              />
              <div className="relative h-80 overflow-hidden sm:h-[420px] lg:h-[480px]" data-testid="image-harley-street">
                <img
                  src={siteAsset("/clinic/25-harley-street-london.jpeg")}
                  alt="The entrance to our clinic at 25 Harley Street, London"
                  width={1200}
                  height={1600}
                  className="h-full w-full object-cover object-[center_65%]"
                />
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-r from-background via-background/10 to-transparent" />
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-t from-background via-transparent to-background/10" />
                <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-12 bg-gradient-to-b from-background to-transparent" />
                <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 w-6 bg-gradient-to-l from-background to-transparent" />
              </div>
            </div>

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
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
