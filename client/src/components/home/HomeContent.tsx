import { siteAsset, siteHtml } from "@/lib/preview";
import { useSiteSettings } from "@/hooks/use-settings";
import { homeIntroduction, homeCareContent } from "@shared/home-content";

const proseClassName = "prose prose-lg prose-slate max-w-none prose-headings:font-serif prose-headings:text-primary prose-h2:text-2xl md:prose-h2:text-3xl prose-h2:mt-12 first:prose-h2:mt-0 prose-p:leading-relaxed prose-a:text-primary prose-img:rounded-xl";

export function HomeContent({ section }: { section: "introduction" | "care" }) {
  const settings = useSiteSettings();
  const introduction = section === "introduction";
  // Clearing either CMS field intentionally hides that section.
  const content = introduction
    ? settings.home_introduction_content ?? homeIntroduction
    : settings.home_care_content ?? homeCareContent;

  if (!content.trim()) return null;

  const clinicIntro = introduction
    ? content.match(/^\s*<h2\b[^>]*>\s*25 Harley (?:Street|St\.?),\s*Outpatient Centre\s*<\/h2>[\s\S]*?(?=<h2\b|$)/i)?.[0]
    : undefined;
  const remainingContent = clinicIntro ? content.slice(clinicIntro.length) : content;

  return (
    <section
      className={`py-12 md:py-14 ${introduction ? "bg-background" : "bg-secondary/30"}`}
      data-testid={`section-home-${section}`}
      aria-label={introduction ? "Our specialist centre" : "Our approach to surgery"}
    >
      <div className="mx-auto w-full max-w-7xl space-y-10 px-4 md:px-8">
        {clinicIntro && (
          <div className="grid items-center gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,0.65fr)] lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-10">
            <div className={proseClassName} dangerouslySetInnerHTML={{ __html: siteHtml(clinicIntro) }} />
            <img
              src={siteAsset("/clinic/25-harley-street-london.jpeg")}
              alt="The entrance to our clinic at 25 Harley Street, London"
              width={1200}
              height={1600}
              loading="lazy"
              className="aspect-[4/3] w-full rounded-xl object-cover object-[center_65%]"
            />
          </div>
        )}
        {remainingContent.trim() && (
          <div className={proseClassName} dangerouslySetInnerHTML={{ __html: siteHtml(remainingContent) }} />
        )}
      </div>
    </section>
  );
}
