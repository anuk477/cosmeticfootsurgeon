/// <reference types="google.maps" />

import { importLibrary, setOptions } from "@googlemaps/js-api-loader";
import { useEffect, useState } from "react";
import { siteAsset } from "@/lib/preview";
import { ReviewQuote, ReviewStars } from "./ReviewCarousel";

const placeId = "ChIJb7-ZitMadkgRM01vlybi1-0";
const mapsApiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY?.trim();
export const googleReviewsConfigured = Boolean(mapsApiKey);

let placesLibrary: Promise<google.maps.PlacesLibrary> | undefined;

function loadPlacesLibrary(apiKey: string) {
  if (!placesLibrary) {
    setOptions({ key: apiKey, v: "weekly", language: "en-GB", region: "GB" });
    placesLibrary = importLibrary("places");
  }
  return placesLibrary;
}

type GoogleReview = {
  author: string;
  quote?: string | null;
  excerpt?: boolean;
  photoUrl?: string | null;
  authorUrl?: string | null;
  sourceUrl?: string | null;
  reportUrl?: string | null;
  relativeTime?: string | null;
};

export function GoogleReviewCard({ review, attributions = [] }: {
  review: GoogleReview;
  attributions?: google.maps.places.Attribution[];
}) {
  const { author, quote } = review;
  const logo = <img src={siteAsset("/google-maps-attribution.png")} alt="Google Maps" className="h-[18px] w-auto" />;

  return (
    <figure className="flex w-full flex-col gap-3 rounded-xl bg-background p-5 text-left text-foreground md:p-6">
      <figcaption className="flex items-center gap-3">
        {review.photoUrl ? (
          <img src={review.photoUrl} alt="" width={36} height={36} className="size-9 shrink-0 rounded-full" loading="lazy" referrerPolicy="no-referrer" />
        ) : (
          <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full bg-primary/10 text-sm font-semibold text-primary">{author.charAt(0).toUpperCase()}</span>
        )}
        <div className="min-w-0">
          {review.authorUrl ? (
            <a href={review.authorUrl} target="_blank" rel="noopener noreferrer" className="break-words text-sm font-semibold text-primary underline-offset-4 hover:underline">{author}</a>
          ) : (
            <span className="break-words text-sm font-semibold text-primary">{author}</span>
          )}
          {review.relativeTime && <p className="text-xs text-muted-foreground">{review.relativeTime}</p>}
        </div>
      </figcaption>
      <ReviewStars rating={5} />
      {quote && <ReviewQuote quote={quote} excerpt={review.excerpt} />}
      <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-primary/15 pt-1 text-xs">
        {review.sourceUrl ? (
          <a href={review.sourceUrl} target="_blank" rel="noopener noreferrer" aria-label={`Original review by ${author} on Google Maps`} className="px-2.5 pt-2.5 pb-1.5 focus-visible:outline-2 focus-visible:outline-primary">{logo}</a>
        ) : (
          <span className="px-2.5 pt-2.5 pb-1.5">{logo}</span>
        )}
        {attributions.map(({ provider, providerURI }, index) => (
          providerURI ? (
            <a key={index} href={providerURI} target="_blank" rel="noopener noreferrer" className="text-muted-foreground underline">{provider}</a>
          ) : (
            <span key={index} className="text-muted-foreground">{provider}</span>
          )
        ))}
        {review.reportUrl && (
          <a href={review.reportUrl} target="_blank" rel="noopener noreferrer" className="text-muted-foreground underline-offset-4 hover:underline">Report review</a>
        )}
      </div>
    </figure>
  );
}

type ReviewFeed = { reviews: GoogleReview[]; attributions: google.maps.places.Attribution[] };

export function useGoogleReviewFeed(mediaAllowed: boolean) {
  const [feed, setFeed] = useState<ReviewFeed>();

  useEffect(() => {
    if (!mapsApiKey || !mediaAllowed) {
      setFeed(undefined);
      return;
    }

    let active = true;
    const timeout = window.setTimeout(() => { active = false; }, 15_000);
    loadPlacesLibrary(mapsApiKey).then(async ({ Place }) => {
      if (!active) return;
      const place = new Place({ id: placeId });
      await place.fetchFields({ fields: ["reviews"] });
      if (!active) return;
      setFeed({
        reviews: place.reviews?.filter(({ rating }) => rating === 5).map((review) => ({
          author: review.authorAttribution?.displayName || "Google Maps reviewer",
          quote: review.originalText || review.text,
          photoUrl: review.authorAttribution?.photoURI,
          authorUrl: review.authorAttribution?.uri,
          sourceUrl: review.googleMapsURI,
          reportUrl: review.flagContentURI,
          relativeTime: review.relativePublishTimeDescription,
        })) ?? [],
        attributions: place.attributions ?? [],
      });
    }).catch(() => {
      if (active) setFeed(undefined);
    }).finally(() => window.clearTimeout(timeout));

    return () => {
      active = false;
      window.clearTimeout(timeout);
    };
  }, [mediaAllowed]);

  return mediaAllowed ? feed : undefined;
}
