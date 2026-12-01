import { siteHtml, siteAsset } from "@/lib/preview";
import { treatmentPageHeading, londonConsultationContent } from "@shared/site-seo";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { useRoute } from "wouter";
import { useQuery } from "@tanstack/react-query";
import NotFound from "@/pages/not-found";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { ArrowLeft, Pause, Play } from "lucide-react";
import feetImage from "@/assets/feet-aesthetic.png";
import { TreatmentGallery } from "@/components/TreatmentGallery";
import { useSiteSettings } from "@/hooks/use-settings";
import { usePageMeta } from "@/hooks/use-page-meta";
import { decodedPathSegment, pathSegment } from "@/lib/url";
import { trackEvent } from "@/lib/analytics";
import { procedureTreatments } from "@shared/treatment-content";
import { getTreatmentImages } from "@shared/treatment-images";
import { useRef, useState } from "react";

function ProcedureVideo({ src, label }: { src: string; label: string }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  return (
    <figure className="relative group">
      <video
        ref={videoRef}
        autoPlay muted loop playsInline preload="auto"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        aria-label={label}
        className="block w-full h-auto bg-black"
      >
        <source src={siteAsset(src)} type="video/mp4" />
        Your browser does not support embedded video. <a href={siteAsset(src)}>Download the {label.toLowerCase()}</a>.
      </video>
      <button type="button" aria-label={playing ? "Pause video" : "Play video"} className="absolute bottom-12 right-2 flex h-10 w-10 items-center justify-center rounded-full bg-black/70 text-white opacity-80 transition-opacity hover:opacity-100 focus-visible:opacity-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white" onClick={() => { const video = videoRef.current; if (video) { if (video.paused) void video.play().catch(() => {}); else video.pause(); } }}>
        {playing ? <Pause size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}
      </button>
      <figcaption className="px-3 py-2 text-center text-sm text-muted-foreground">Video of surgery</figcaption>
    </figure>
  );
}

export default function Treatment() {
  const [, params] = useRoute("/treatment/:id");
  const treatmentId = decodedPathSegment(params?.id);
  const settings = useSiteSettings();

  const { data: cmsTreatment, isLoading } = useQuery<any>({
    queryKey: [`/api/treatments/${treatmentId ? pathSegment(treatmentId) : ""}`],
    enabled: !!treatmentId,
  });

  const { data: cmsTreatments } = useQuery<any[]>({
    queryKey: ["/api/treatments"],
  });
  const previewTreatments = import.meta.env.DEV ? procedureTreatments : [];
  const treatment = cmsTreatment ?? previewTreatments.find((item) => item.id === treatmentId);
  const allTreatments = cmsTreatments ?? previewTreatments;

  const siteName = settings.site_name || "Cosmetic Foot Surgery";
  usePageMeta(
    treatment ? treatment.metaTitle || `${treatment.title} | ${siteName}` : undefined,
    treatment
      ? treatment.metaDescription || treatment.shortDescription || settings.seo_site_description
      : undefined,
  );

  if (isLoading && !treatment) {
    return (
      <div className="min-h-screen bg-background font-sans">
        <Navbar />
        <div className="flex items-center justify-center py-32 text-muted-foreground">Loading...</div>
      </div>
    );
  }

  if (!treatment) return <NotFound />;

  const images = getTreatmentImages(treatment.id, treatment.images).map(siteAsset);
  const tikTokProcedureVideo = treatment.id === "toe-lengthening"
    ? "7632672280807574806"
    : treatment.id === "foot-narrowing"
      ? "7597820597850115350"
      : treatment.id === "toe-deformities"
        ? "7685773896133479702"
        : treatment.id === "toe-tuft"
          ? "7585186688050203926"
          : treatment.id === "tailors-bunion"
            ? "7658646227084446998"
            : treatment.id === "overlapping-toe"
              ? "7616304690371874070"
              : treatment.id === "lumps-and-bumps"
                ? "7667891717470784790"
                : undefined;
  const procedureVideo = treatment.id === "joined-toes"
      ? { src: "/treatments/joined-toes/webbed-toe-separation.mp4", label: "Webbed toe separation video" }
      : treatment.id === "corn-removal"
        ? { src: "/treatments/corn-removal/corn-removal.mp4", label: "Corn removal surgery video" }
        : treatment.id === "bunion-surgery"
          ? { src: "/treatments/bunion-surgery/bunion-surgery.mp4", label: "Bunion surgery video" }
          : undefined;

  const otherTreatments = allTreatments.filter((t: any) => t.id !== treatmentId).slice(0, 5);

  return (
    <div className="min-h-screen bg-background font-sans">
      <Navbar />
      <main>
        <div className="bg-secondary/30 py-12 border-b border-border/50">
          <div className="container mx-auto px-4 md:px-6">
            <Link href="/" className="inline-flex items-center text-sm text-muted-foreground hover:text-primary mb-6 transition-colors">
              <ArrowLeft className="w-4 h-4 mr-2" /> {settings.back_home_label || "Back to Home"}
            </Link>
            <h1 className="break-words text-3xl sm:text-4xl md:text-5xl font-serif text-primary">{treatmentPageHeading(treatment.title)}</h1>
          </div>
        </div>

        <div className="container mx-auto px-4 md:px-6 py-12">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12">
            <div className="min-w-0 lg:col-span-2 [overflow-wrap:anywhere]">
              <div
                className="prose sm:prose-lg prose-slate max-w-none prose-headings:font-serif prose-headings:text-primary prose-a:text-primary hover:prose-a:text-primary/80"
                dangerouslySetInnerHTML={{ __html: siteHtml(treatment.content) }}
              />

              <div className="prose sm:prose-lg prose-slate mt-10 max-w-none prose-headings:font-serif prose-headings:text-primary prose-a:text-primary" dangerouslySetInnerHTML={{ __html: siteHtml(londonConsultationContent) }} />

              <p className="mt-8 text-muted-foreground">Learn more about <Link href="/" className="text-primary underline">cosmetic foot surgery in London</Link>, <Link href="/about" className="text-primary underline">meet our team</Link> or <Link href="/contact" className="text-primary underline">arrange a consultation</Link>.</p>

              <TreatmentGallery images={images} title={treatment.title} treatmentId={treatment.id} />

              <div className="mt-12 p-5 sm:p-8 bg-primary/5 rounded-2xl border border-primary/10">
                <h3 className="text-xl font-serif text-primary mb-4" data-testid="text-treatment-cta-title">
                  {settings.treatment_cta_title || "Interested in this treatment?"}
                </h3>
                <p className="text-muted-foreground mb-6" data-testid="text-treatment-cta-text">
                  {settings.treatment_cta_text ||
                    "Book a consultation with our specialists to discuss your needs and suitability for this procedure."}
                </p>
                <Link href="/contact" onClick={() => trackEvent("consultation_cta_click", { placement: "treatment_page", treatment_id: treatment.id })}>
                  <Button size="lg" className="bg-primary text-white hover:bg-primary/90 font-serif" data-testid="button-treatment-cta">
                    {settings.treatment_cta_button || "Enquire Now"}
                  </Button>
                </Link>
              </div>
            </div>

            <div className="min-w-0 space-y-8">
              <div className="lg:sticky lg:top-24">
                <div className={procedureVideo || tikTokProcedureVideo ? "mx-auto mb-6 w-full max-w-[280px] overflow-hidden rounded-xl border border-border shadow-sm" : "mb-6 overflow-hidden rounded-xl border border-border shadow-sm"}>
                  {tikTokProcedureVideo ? (
                    <figure>
                      <iframe
                        src={`https://www.tiktok.com/player/v1/${tikTokProcedureVideo}?autoplay=1&muted=1&loop=1&controls=1`}
                        title={`${treatment.title} surgery video`}
                        className="block aspect-[9/16] w-full border-0 bg-black"
                        allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
                        allowFullScreen
                        referrerPolicy="strict-origin-when-cross-origin"
                      />
                      <figcaption className="px-3 py-2 text-center text-sm text-muted-foreground">
                        Video of surgery · <a href={`https://www.tiktok.com/@cosmeticfootsurgery/video/${tikTokProcedureVideo}`} target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-4">Watch on TikTok</a>
                      </figcaption>
                    </figure>
                  ) : procedureVideo ? (
                    <ProcedureVideo key={procedureVideo.src} {...procedureVideo} />
                  ) : (
                    <img src={images[0] || feetImage} alt={`${treatment.title} — procedure photograph`} className="w-full h-auto object-contain aspect-[4/3]" />
                  )}
                </div>

                {otherTreatments.length > 0 && (
                  <div className="bg-white p-6 rounded-xl border border-border shadow-sm">
                    <h4 className="font-serif text-lg text-primary mb-4">{settings.treatment_other_heading || "Other Treatments"}</h4>
                    <ul className="space-y-3">
                      {otherTreatments.map((t: any) => (
                        <li key={t.id}>
                          <Link href={`/treatment/${pathSegment(t.id)}`} onClick={() => trackEvent("treatment_select", { treatment_id: t.id, placement: "related" })} className="text-sm text-muted-foreground hover:text-primary transition-colors block py-1 border-b border-border/50 last:border-0">
                            {t.title}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
