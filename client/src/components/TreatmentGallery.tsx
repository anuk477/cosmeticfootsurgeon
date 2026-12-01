import { useState, useCallback, useEffect, useRef } from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { ChevronLeft, ChevronRight, X, Maximize2 } from "lucide-react";
import { useSiteSettings } from "@/hooks/use-settings";
import { trackEvent } from "@/lib/analytics";

export function TreatmentGallery({
  images,
  title,
  treatmentId,
}: {
  images: string[];
  title: string;
  treatmentId: string;
}) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const galleryRef = useRef<HTMLDivElement>(null);
  const settings = useSiteSettings();

  const close = useCallback(() => setOpenIndex(null), []);
  const prev = useCallback(
    () => setOpenIndex((i) => (i === null ? i : (i - 1 + images.length) % images.length)),
    [images.length],
  );
  const next = useCallback(
    () => setOpenIndex((i) => (i === null ? i : (i + 1) % images.length)),
    [images.length],
  );

  useEffect(() => {
    if (openIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openIndex, prev, next]);

  if (!images || images.length === 0) return null;

  return (
    <section className="mt-12" data-testid="section-gallery">
      <h2 className="text-2xl font-serif text-primary mb-2" data-testid="text-gallery-title">
        {settings.treatment_gallery_title || "Before & After Gallery"}
      </h2>
      <p className="text-muted-foreground mb-6 text-sm" data-testid="text-gallery-text">
        {(settings.treatment_gallery_text ||
          "Real patient results from our {treatment} procedures. Tap any image to enlarge."
        ).replace("{treatment}", title.toLowerCase())}
      </p>

      {images.length > 1 && <div className="mb-4 flex items-center justify-between gap-3">
        <span className="text-sm text-muted-foreground">Scroll to explore {images.length} photos</span>
        <div className="flex gap-2">
          <button type="button" aria-label="Scroll gallery left" onClick={() => galleryRef.current?.scrollBy({ left: -300, behavior: "smooth" })} className="flex h-11 w-11 items-center justify-center rounded-full border border-border bg-white text-primary hover:bg-secondary focus-visible:outline focus-visible:outline-2"><ChevronLeft size={20} /></button>
          <button type="button" aria-label="Scroll gallery right" onClick={() => galleryRef.current?.scrollBy({ left: 300, behavior: "smooth" })} className="flex h-11 w-11 items-center justify-center rounded-full border border-border bg-white text-primary hover:bg-secondary focus-visible:outline focus-visible:outline-2"><ChevronRight size={20} /></button>
        </div>
      </div>}
      <div ref={galleryRef} className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-3" aria-label={`${title} photo gallery`}>
        {images.map((src, i) => (
          <button
            key={`${src}-${i}`}
            type="button"
            onClick={() => {
              trackEvent("gallery_open", { treatment_id: treatmentId, image_index: i + 1 });
              setOpenIndex(i);
            }}
            data-testid={`button-gallery-image-${i}`}
            className="group relative aspect-square w-[min(80%,280px)] shrink-0 snap-start overflow-hidden rounded-xl border border-border bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
          >
            <img
              src={src}
              alt={`${title} — patient result ${i + 1}`}
              loading="lazy"
              className="w-full h-full object-contain object-center"
            />
            <span className="absolute bottom-3 right-3 rounded-full bg-black/70 p-2 text-white" aria-hidden="true"><Maximize2 size={16} /></span>
          </button>
        ))}
      </div>

      <Dialog open={openIndex !== null} onOpenChange={(o) => !o && close()}>
        <DialogContent
          className="max-w-4xl w-full bg-black/95 border-0 p-0 overflow-hidden [&>button]:hidden"
          data-testid="dialog-gallery"
        >
          <DialogTitle className="sr-only">{title} photo gallery</DialogTitle>
          {openIndex !== null && (
            <div className="relative flex items-center justify-center">
              <img
                src={images[openIndex]}
                alt={`${title} — patient result ${openIndex + 1}`}
                className="max-h-[80vh] w-auto mx-auto object-contain"
              />

              <button
                type="button"
                onClick={close}
                aria-label="Close"
                data-testid="button-gallery-close"
                className="absolute top-3 right-3 flex items-center justify-center w-10 h-10 rounded-full bg-white/15 text-white hover:bg-white/30 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={prev}
                    aria-label="Previous image"
                    data-testid="button-gallery-prev"
                    className="absolute left-3 top-1/2 -translate-y-1/2 flex items-center justify-center w-11 h-11 rounded-full bg-white/15 text-white hover:bg-white/30 transition-colors"
                  >
                    <ChevronLeft className="w-6 h-6" />
                  </button>
                  <button
                    type="button"
                    onClick={next}
                    aria-label="Next image"
                    data-testid="button-gallery-next"
                    className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center justify-center w-11 h-11 rounded-full bg-white/15 text-white hover:bg-white/30 transition-colors"
                  >
                    <ChevronRight className="w-6 h-6" />
                  </button>
                  <div className="absolute bottom-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-black/60 text-white text-xs">
                    {openIndex + 1} / {images.length}
                  </div>
                </>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
