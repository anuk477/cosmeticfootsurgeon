import { siteHtml } from "@/lib/preview";
import { ConsentGate } from "@/components/CookieConsent";
import { pageSeo, londonConsultationContent } from "@shared/site-seo";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { useSiteSettings } from "@/hooks/use-settings";
import { usePageMeta } from "@/hooks/use-page-meta";
import { extractYouTubeId } from "@shared/youtube";
import type { Video } from "@shared/schema";
import { TikTokProfile } from "@/components/TikTokProfile";
import { videosPageTikTokIds } from "@shared/social-posts";



export default function Videos() {
  const settings = useSiteSettings();
  usePageMeta(
    settings.seo_videos_title || pageSeo.videos.title,
    settings.seo_videos_description || pageSeo.videos.description,
  );
  const { data: videos = [], isLoading } = useQuery<Video[]>({
    queryKey: ["/api/videos"],
  });

  const title = settings.videos_title || "Videos";
  const intro = settings.videos_intro || pageSeo.videos.intro;

  return (
    <div className="min-h-screen bg-background font-sans">
      <Navbar />
      <main>
        {/* Hero Section */}
        <section className="bg-primary py-8 md:py-10 text-primary-foreground">
          <div className="container mx-auto px-4 md:px-6 text-center">
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-3xl md:text-4xl font-serif leading-tight text-primary-foreground text-balance mb-3"
              data-testid="text-videos-title"
            >
              {title}
            </motion.h1>
            <p className="text-base md:text-lg leading-relaxed text-primary-foreground/90 text-balance max-w-3xl mx-auto" data-testid="text-videos-intro">
              {intro}
            </p>
          </div>
        </section>

        <TikTokProfile />

        <section className="py-12 md:py-16" aria-labelledby="individual-tiktok-heading">
          <div className="container mx-auto px-4 md:px-6">
            <h2 id="individual-tiktok-heading" className="mb-8 text-center font-serif text-2xl md:text-3xl">Our TikTok videos</h2>
            <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {videosPageTikTokIds.map((id, index) => (
                <article key={id} className="mx-auto w-full max-w-[360px] overflow-hidden rounded-xl border border-border bg-white shadow-sm">
                  <iframe
                    src={`https://www.tiktok.com/player/v1/${id}?autoplay=0`}
                    title={`Cosmetic Foot Surgery TikTok video ${index + 1}`}
                    className="aspect-[9/16] w-full border-0"
                    loading="eager"
                    allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
                    allowFullScreen
                    referrerPolicy="strict-origin-when-cross-origin"
                  />
                  <div className="border-t border-border p-4">
                    <a
                      href={`https://www.tiktok.com/@cosmeticfootsurgery/video/${id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm font-medium text-primary underline underline-offset-4"
                    >Watch on TikTok</a>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Videos Grid */}
        <section className="pb-20">
          <div className="container mx-auto px-4 md:px-6">
            {isLoading ? (
              <p className="text-center text-muted-foreground">Loading videos...</p>
            ) : videos.length === 0 ? null : (
              <div className="grid gap-10 md:grid-cols-2 max-w-5xl mx-auto">
                {videos.map((video, i) => {
                  const videoId = extractYouTubeId(video.youtubeUrl);
                  if (!videoId) return null;
                  return (
                    <motion.div
                      key={video.id}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: (i % 2) * 0.1 }}
                      className="bg-white rounded-xl border border-border overflow-hidden shadow-sm"
                      data-testid={`card-video-${video.id}`}
                    >
                      <div className="aspect-video">
                        <ConsentGate label="YouTube video">
<iframe
                          src={`https://www.youtube-nocookie.com/embed/${videoId}`}
                          title={video.title}
                          className="w-full h-full"
                          loading="lazy"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                          allowFullScreen
                          data-testid={`iframe-video-${video.id}`}
                        />
</ConsentGate>
                      </div>
                      <div className="p-6">
                        <h2 className="text-xl font-serif text-primary" data-testid={`text-video-title-${video.id}`}>
                          {video.title}
                        </h2>
                        {video.description && (
                          <p className="text-sm text-muted-foreground mt-2" data-testid={`text-video-description-${video.id}`}>
                            {video.description}
                          </p>
                        )}
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
        <section className="container mx-auto px-4 pb-16 md:px-6"><div className="prose prose-lg prose-slate mx-auto max-w-4xl prose-headings:font-serif prose-headings:text-primary prose-a:text-primary" dangerouslySetInnerHTML={{ __html: siteHtml(londonConsultationContent) }} /></section>
      </main>
      <Footer />
    </div>
  );
}
