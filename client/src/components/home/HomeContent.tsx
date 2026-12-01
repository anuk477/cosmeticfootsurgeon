import { siteHtml } from "@/lib/preview";
import { useSiteSettings } from "@/hooks/use-settings";
import { homeIntroduction, homeCareContent, homeFaqContent } from "@shared/home-content";

export function HomeContent({ section }: { section: "introduction" | "care" | "faq" }) {
  const settings = useSiteSettings();
  const introduction = section === "introduction";
  // Clearing either CMS field intentionally hides that section.
  const content = section === "faq" ? homeFaqContent : introduction
    ? settings.home_introduction_content ?? homeIntroduction
    : settings.home_care_content ?? homeCareContent;

  if (!content.trim()) return null;

  return (
    <section
      className={`py-12 md:py-14 ${introduction ? "bg-background" : "bg-secondary/30"}`}
      data-testid={`section-home-${section}`}
      aria-label={section === "faq" ? "Frequently asked questions" : introduction ? "Our specialist centre" : "Our approach to surgery"}
    >
      <div className="mx-auto w-full max-w-7xl px-4 md:px-8">
        <div
          className="prose prose-lg prose-slate max-w-none prose-headings:font-serif prose-headings:text-primary prose-h2:text-2xl md:prose-h2:text-3xl prose-h2:mt-12 first:prose-h2:mt-0 prose-p:leading-relaxed prose-a:text-primary prose-img:rounded-xl"
          dangerouslySetInnerHTML={{ __html: siteHtml(content) }}
        />
      </div>
    </section>
  );
}
