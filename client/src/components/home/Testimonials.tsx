import { useQuery } from "@tanstack/react-query";
import { useCookieConsent } from "@/components/CookieConsent";
import { useSiteSettings } from "@/hooks/use-settings";
import { clinicGoogleReviews } from "@shared/clinic-google-reviews";
import { clinicTestimonials } from "@shared/clinic-testimonials";
import type { Review } from "@shared/schema";
import { GoogleReviewCard, googleReviewsConfigured, useGoogleReviewFeed } from "./GoogleReviews";
import { ReviewCarousel, ReviewQuote, ReviewStars } from "./ReviewCarousel";

type Testimonial = Pick<Review, "author" | "quote"> & { rating?: number };

function authorKey(author: string) {
  return author.toLowerCase().replace(/[\s.,]+/g, "");
}

const suppliedGoogleAuthors = new Set(clinicGoogleReviews.map(({ author }) => authorKey(author)));
const originalTestimonial = clinicTestimonials.find(({ author }) => authorKey(author) === "mrldnottingham");
const defaultTestimonialQuote = "I was over the moon with the service provided. I am healing well and the scar has almost disappeared after only 3 months. Would thoroughly recommend this centre.";

export function Testimonials() {
  const settings = useSiteSettings();
  const { preferences, openSettings } = useCookieConsent();
  const googleFeed = useGoogleReviewFeed(preferences.media);
  const additionalGoogleReviews = googleFeed?.reviews.filter(({ author }) => !suppliedGoogleAuthors.has(authorKey(author))) ?? [];

  const { data: reviews = [] } = useQuery<Review[]>({
    queryKey: ["/api/reviews"],
    staleTime: Infinity,
  });

  const fallback: Testimonial[] = [
    {
      quote: settings.testimonial_quote || defaultTestimonialQuote,
      author: settings.testimonial_author || "Mr L. D., Nottingham",
      rating: 5,
    },
  ];

  const featured = reviews.length > 0 ? reviews : fallback;
  const featuredAuthors = new Set(featured.map(({ author }) => authorKey(author)));
  const items: Testimonial[] = [
    ...featured.map((review) => (
      originalTestimonial && authorKey(review.author) === authorKey(originalTestimonial.author) && review.quote === defaultTestimonialQuote
        ? { ...review, quote: originalTestimonial.quote }
        : review
    )),
    ...clinicTestimonials.filter(({ author }) => !featuredAuthors.has(authorKey(author))),
  ];

  return (
    <section id="testimonials" aria-labelledby="testimonials-heading" className="scroll-mt-28 py-12 md:py-16 bg-primary text-primary-foreground relative overflow-hidden">
      <div className="w-full px-4 text-center md:px-6">
        <h2 id="testimonials-heading" className="mb-7 text-3xl text-primary-foreground md:text-4xl">Patient testimonials</h2>
        <ReviewCarousel label="Patient testimonial carousel">
          {clinicGoogleReviews.map((review) => (
            <GoogleReviewCard key={`google-supplied-${review.author}`} review={review} />
          ))}
          {additionalGoogleReviews.map((review, index) => (
            <GoogleReviewCard key={review.sourceUrl || `google-live-${index}`} review={review} attributions={googleFeed?.attributions} />
          ))}
          {items.map(({ author, quote, rating }) => (
            <figure key={`${author}:${quote}`} className="flex w-full flex-col gap-3 rounded-xl bg-background p-5 text-left text-foreground md:p-6">
              <figcaption className="text-xs font-semibold uppercase tracking-wide text-primary">{author}</figcaption>
              {rating != null && rating > 0 && <ReviewStars rating={rating} />}
              <ReviewQuote quote={`“${quote}”`} />
            </figure>
          ))}
        </ReviewCarousel>

        {googleReviewsConfigured && !preferences.media && (
          <button type="button" onClick={openSettings} className="mt-4 min-h-11 px-2 text-sm text-primary-foreground underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
            Allow live Google reviews
          </button>
        )}
      </div>
    </section>
  );
}
