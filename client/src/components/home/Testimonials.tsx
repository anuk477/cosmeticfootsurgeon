import { useState, useEffect } from "react";
import { Quote, ChevronLeft, ChevronRight, Star } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useSiteSettings } from "@/hooks/use-settings";
import type { Review } from "@shared/schema";

export function Testimonials() {
  const settings = useSiteSettings();
  const [index, setIndex] = useState(0);

  const { data: reviews = [] } = useQuery<Review[]>({
    queryKey: ["/api/reviews"],
    staleTime: Infinity,
  });

  const fallback: Pick<Review, "quote" | "author" | "rating">[] = [
    {
      quote:
        settings.testimonial_quote ||
        "I was over the moon with the service provided. I am healing well and the scar has almost disappeared after only 3 months. Would thoroughly recommend this centre.",
      author: settings.testimonial_author || "Mr L. D., Nottingham",
      rating: 5,
    },
  ];

  const items = reviews.length > 0 ? reviews : fallback;
  const safeIndex = index % items.length;
  const current = items[safeIndex];

  useEffect(() => {
    if (items.length <= 1) return;
    const timer = setInterval(() => setIndex((i) => (i + 1) % items.length), 8000);
    return () => clearInterval(timer);
  }, [items.length]);

  const prev = () => setIndex((i) => (i - 1 + items.length) % items.length);
  const next = () => setIndex((i) => (i + 1) % items.length);

  return (
    <section className="py-10 md:py-12 bg-primary text-primary-foreground relative overflow-hidden">
      {/* Abstract Background Element */}
      <div className="absolute top-0 right-0 w-1/2 h-full bg-white/5 rounded-l-full blur-3xl pointer-events-none" />

      <div className="container px-4 md:px-6 mx-auto relative z-10 text-center">
        <Quote className="w-8 h-8 mx-auto mb-3 text-secondary opacity-80" />

        {current.rating > 0 && (
          <div className="flex items-center justify-center gap-1 mb-4" data-testid="rating-testimonial">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                className={`w-5 h-5 ${i < current.rating ? "text-secondary fill-secondary" : "text-white/25"}`}
              />
            ))}
          </div>
        )}

        <blockquote className="text-2xl md:text-4xl font-serif italic mb-4 max-w-4xl mx-auto leading-normal" data-testid="text-testimonial-quote">
          "{current.quote}"
        </blockquote>

        <cite className="not-italic text-secondary font-medium tracking-wider text-sm uppercase" data-testid="text-testimonial-author">
          — {current.author}
        </cite>

        {items.length > 1 && (
          <div className="flex items-center justify-center gap-4 mt-5">
            <button
              type="button"
              onClick={prev}
              aria-label="Previous review"
              data-testid="button-testimonial-prev"
              className="flex items-center justify-center w-10 h-10 rounded-full bg-white/10 hover:bg-white/25 transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2">
              {items.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-label={`Go to review ${i + 1}`}
                  data-testid={`button-testimonial-dot-${i}`}
                  className={`w-2 h-2 rounded-full transition-colors ${i === safeIndex ? "bg-secondary" : "bg-white/30 hover:bg-white/50"}`}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={next}
              aria-label="Next review"
              data-testid="button-testimonial-next"
              className="flex items-center justify-center w-10 h-10 rounded-full bg-white/10 hover:bg-white/25 transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
