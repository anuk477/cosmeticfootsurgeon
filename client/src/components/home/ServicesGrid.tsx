import { siteAsset } from "@/lib/preview";
import { ArrowRight } from "lucide-react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import feetImage from "@/assets/feet-aesthetic.png";
import { useSiteSettings } from "@/hooks/use-settings";
import { pathSegment } from "@/lib/url";
import { trackEvent } from "@/lib/analytics";

import { procedureTreatments } from "@shared/treatment-content";
import { homeSeo } from "@shared/home-content";
import { getTreatmentThumbnail } from "@shared/treatment-images";

export function ServicesGrid() {
  const { data: cmsTreatments, isLoading } = useQuery<any[]>({
    queryKey: ["/api/treatments"],
  });
  const settings = useSiteSettings();

  const featured = cmsTreatments ?? (import.meta.env.DEV ? procedureTreatments : []);

  return (
    <section id="procedures" className="py-24 bg-background">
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
            {featured.map((item: any, index: number) => (
              <Link key={item.id} href={`/treatment/${pathSegment(item.id)}`} onClick={() => trackEvent("treatment_select", { treatment_id: item.id, placement: "home_grid", position: index + 1 })} className="block h-full">
                <div
                  className="group h-full relative overflow-hidden rounded-xl bg-white border border-border/50 hover:border-primary/20 hover:shadow-lg transition-all duration-300 flex flex-col"
                >
                  <div className="aspect-square overflow-hidden bg-secondary/30">
                    <img
                      src={siteAsset(getTreatmentThumbnail(item.id, item.images) || feetImage)}
                      alt={item.title}
                      loading="lazy"
                      className="block h-full w-full object-contain"
                    />
                  </div>
                  <div className="p-6 flex flex-col flex-grow">
                    <h3 className="text-xl font-serif text-primary mb-2">{item.title}</h3>
                    <p className="text-sm text-muted-foreground mb-4 flex-grow">{item.shortDescription}</p>
                    <div className="flex items-center text-sm font-medium text-primary mt-auto">
                      {settings.home_services_button || "View Procedure"} <ArrowRight className="ml-2 w-4 h-4 transition-transform group-hover:translate-x-1" />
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
