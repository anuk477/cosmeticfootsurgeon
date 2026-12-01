import { siteHtml } from "@/lib/preview";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { useRoute, Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import NotFound from "@/pages/not-found";
import { ArrowLeft } from "lucide-react";
import { useSiteSettings } from "@/hooks/use-settings";
import { usePageMeta } from "@/hooks/use-page-meta";

export default function Page() {
  const [, params] = useRoute("/:slug");
  const slug = params?.slug;
  const settings = useSiteSettings();

  const { data: page, isLoading, isError } = useQuery<any>({
    queryKey: [`/api/pages/${slug}`],
    enabled: !!slug,
    retry: false,
  });

  const siteName = settings.site_name || "Cosmetic Foot Surgery";
  usePageMeta(
    page ? page.metaTitle || `${page.title} | ${siteName}` : undefined,
    page ? page.metaDescription || settings.seo_site_description : undefined,
  );

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background font-sans">
        <Navbar />
        <div className="flex items-center justify-center py-32 text-muted-foreground">Loading...</div>
      </div>
    );
  }

  if (isError || !page) return <NotFound />;

  return (
    <div className="min-h-screen bg-background font-sans">
      <Navbar />
      <main>
        <div className="bg-secondary/30 py-12 border-b border-border/50">
          <div className="container mx-auto px-4 md:px-6">
            <Link href="/" className="inline-flex items-center text-sm text-muted-foreground hover:text-primary mb-6 transition-colors" data-testid="link-back-home">
              <ArrowLeft className="w-4 h-4 mr-2" /> {settings.back_home_label || "Back to Home"}
            </Link>
            <h1 className="text-4xl md:text-5xl font-serif text-primary" data-testid="text-page-title">{page.title}</h1>
          </div>
        </div>

        <div className="container mx-auto px-4 md:px-6 py-12 max-w-4xl">
          <div
            className="prose prose-lg prose-slate max-w-none prose-headings:font-serif prose-headings:text-primary prose-a:text-primary hover:prose-a:text-primary/80"
            data-testid="text-page-content"
            dangerouslySetInnerHTML={{ __html: siteHtml(page.content) }}
          />
        </div>
      </main>
      <Footer />
    </div>
  );
}
