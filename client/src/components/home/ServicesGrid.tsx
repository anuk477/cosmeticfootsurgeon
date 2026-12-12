import { ArrowRight } from "lucide-react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { useSiteSettings } from "@/hooks/use-settings";
import { pathSegment } from "@/lib/url";
import { trackEvent } from "@/lib/analytics";
import { treatmentDropdownNavigation } from "@/lib/treatment-navigation";

import type { Treatment } from "@shared/schema";
import { procedureTreatments } from "@shared/treatment-content";
import { homeSeo } from "@shared/home-content";

const dropdownOrder = new Map<string, number>(
  treatmentDropdownNavigation.map(({ id }, index) => [id, index]),
);

export function ServicesGrid() {
  const { data: cmsTreatments, isLoading } = useQuery<Pick<Treatment, "id" | "title" | "shortDescription">[]>({
    queryKey: ["/api/treatments"],
  });
  const settings = useSiteSettings();

  const treatments = cmsTreatments ?? (import.meta.env.DEV ? procedureTreatments : []);
  const featured = [...treatments].sort((a, b) =>
    (dropdownOrder.get(a.id) ?? dropdownOrder.size) - (dropdownOrder.get(b.id) ?? dropdownOrder.size),
  );

  return (
    <section id="procedures" className="scroll-mt-12 py-24 bg-background">
      <div className="container px-4 md:px-6 mx-auto">
        <div className="text-center mb-16 max-w-3xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-serif text-primary mb-4" data-testid="text-services-title">
            {settings.home_services_title || homeSeo.proceduresHeading}
          </h2>
          <p className="text-muted-foreground text-lg" data-testid="text-services-subtitle">
            {settings.home_services_subtitle ||
              "We offer a comprehensive range of cosmetic and functional foot surgeries using the latest minimally invasive techniques."}
          </p>
        </div>

        {isLoading && !featured.length ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="rounded-xl bg-muted/40 animate-pulse h-64" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {featured.map((item, index) => (
              <Link
                key={item.id}
                href={`/treatment/${pathSegment(item.id)}`}
                onClick={() => trackEvent("treatment_select", { treatment_id: item.id, placement: "home_grid", position: index + 1 })}
                className="block h-full rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
              >
                <div className="group relative flex h-full flex-col overflow-hidden rounded-xl border border-primary/20 bg-secondary/35 shadow-sm shadow-foreground/10 motion-safe:transition-[border-color,box-shadow] motion-safe:duration-200 hover:border-primary/40 hover:shadow-md hover:shadow-foreground/10">
                  <div className="p-6 flex flex-col flex-grow">
                    <h3 className="text-xl font-serif text-primary mb-2">{item.title}</h3>
                    <p className="text-sm text-foreground/85 mb-4 flex-grow">{item.shortDescription}</p>
                    <div className="flex items-center text-sm font-medium text-primary mt-auto">
                      {settings.home_services_button || "View Procedure"} <ArrowRight aria-hidden="true" className="ml-2 w-4 h-4 motion-safe:transition-transform motion-safe:group-hover:translate-x-1" />
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
