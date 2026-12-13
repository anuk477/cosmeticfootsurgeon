import { Children, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Pause, Play, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious, type CarouselApi,
} from "@/components/ui/carousel";
import { cn } from "@/lib/utils";

const controlsClass = "static h-11 w-11 translate-y-0 rounded-full bg-background text-primary";
const carouselOptions = {
  align: "start",
  loop: true,
  breakpoints: { "(prefers-reduced-motion: reduce)": { duration: 0 } },
} as const;

export function ReviewStars({ rating }: { rating: number }) {
  return (
    <span role="img" aria-label={`${rating} out of 5 stars`} className="inline-flex shrink-0 gap-0.5">
      {Array.from({ length: 5 }, (_, index) => (
        <Star key={index} aria-hidden="true" className={cn("size-4", index < rating ? "fill-amber-500 text-amber-700" : "text-foreground/35")} />
      ))}
    </span>
  );
}

export function ReviewQuote({ quote, excerpt }: { quote: string; excerpt?: boolean }) {
  const [expanded, setExpanded] = useState(false);
  const quoteId = useId();
  const canExpand = quote.length > 240 || quote.split("\n").length > 5;

  return (
    <div data-review-expanded={expanded || undefined}>
      <blockquote id={quoteId} className={cn("whitespace-pre-line break-words text-sm leading-relaxed md:text-base", canExpand && !expanded && "line-clamp-6")}>{quote}</blockquote>
      {excerpt && <p className="mt-2 text-xs text-muted-foreground">Review excerpt</p>}
      {canExpand && (
        <button type="button" aria-expanded={expanded} aria-controls={quoteId} onClick={() => setExpanded((value) => !value)} className="mt-2 min-h-10 rounded-sm px-1 text-sm font-medium text-primary underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
          {expanded ? "Show less" : excerpt ? "Read excerpt" : "Read full review"}
        </button>
      )}
    </div>
  );
}

export function ReviewCarousel({ label, children }: { label: string; children: ReactNode }) {
  const carousel = useRef<HTMLDivElement>(null);
  const [api, setApi] = useState<CarouselApi>();
  const [paused, setPaused] = useState(false);
  const count = Children.count(children);

  useEffect(() => {
    if (!api || paused || count < 2) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const timer = window.setInterval(() => {
      const element = carousel.current;
      if (!element || motion.matches || document.hidden || element.matches(":hover, :focus-within, :has([data-review-expanded])")) return;
      const { top, bottom } = element.getBoundingClientRect();
      if (bottom <= 0 || top >= window.innerHeight) return;

      if (api.canScrollNext()) api.scrollNext();
      else if (api.canScrollPrev()) api.scrollTo(0);
    }, 6500);

    return () => window.clearInterval(timer);
  }, [api, count, paused]);

  return (
    <Carousel ref={carousel} setApi={setApi} opts={carouselOptions} aria-label={label}>
      <CarouselContent className="[touch-action:pan-y_pinch-zoom]">
        {Children.map(children, (child, index) => (
          <CarouselItem className="flex sm:basis-1/2 lg:basis-1/3" aria-label={`${index + 1} of ${count}`}>
            {child}
          </CarouselItem>
        ))}
      </CarouselContent>
      {count > 1 && (
        <div className={cn("mt-5 flex items-center justify-center gap-3", count <= 3 && "lg:hidden", count <= 2 && "sm:hidden")}>
          <CarouselPrevious className={controlsClass} aria-label="Previous review" />
          <Button
            type="button"
            variant="outline"
            size="icon"
            className={cn(controlsClass, "motion-reduce:hidden")}
            aria-label={paused ? "Start automatic rotation" : "Pause automatic rotation"}
            onClick={() => setPaused((value) => !value)}
          >
            {paused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
          </Button>
          <CarouselNext className={controlsClass} aria-label="Next review" />
        </div>
      )}
    </Carousel>
  );
}
