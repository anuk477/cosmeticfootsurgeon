import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Hero } from "@/components/home/Hero";
import { PressBar } from "@/components/home/PressBar";
import { ServicesGrid } from "@/components/home/ServicesGrid";
import { HomeContent } from "@/components/home/HomeContent";
import { Testimonials } from "@/components/home/Testimonials";
import { SocialPosts } from "@/components/home/SocialPosts";
import { useSiteSettings } from "@/hooks/use-settings";
import { usePageMeta } from "@/hooks/use-page-meta";

import { homeSeo } from "@shared/home-content";

export default function Home() {
  const settings = useSiteSettings();
  usePageMeta(
    settings.seo_home_title || settings.seo_site_title || homeSeo.title,
    settings.seo_home_description || settings.seo_site_description ||
      homeSeo.description,
  );

  return (
    <div className="min-h-screen bg-background font-sans">
      <Navbar />
      <main>
        <Hero />
        <PressBar />
        <HomeContent section="introduction" />
        <ServicesGrid />
        <HomeContent section="care" />
        <HomeContent section="faq" />
        <Testimonials />
        <SocialPosts />
      </main>
      <Footer />
    </div>
  );
}
