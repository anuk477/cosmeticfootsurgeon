import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { useSiteSettings } from "@/hooks/use-settings";
import { usePageMeta } from "@/hooks/use-page-meta";

export default function NotFound() {
  const settings = useSiteSettings();
  const backLabel = settings.back_home_label || "Back to Home";
  usePageMeta(`Page Not Found | ${settings.site_name || "Cosmetic Foot Surgery"}`);

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-secondary/30 px-4">
      <div className="text-center max-w-md">
        <p className="text-sm uppercase tracking-widest text-muted-foreground mb-4" data-testid="text-404-code">
          404
        </p>
        <h1 className="text-3xl md:text-4xl font-serif text-primary mb-4" data-testid="text-404-title">
          Page Not Found
        </h1>
        <p className="text-muted-foreground mb-8" data-testid="text-404-message">
          Sorry, the page you are looking for doesn't exist or may have been moved.
        </p>
        <Link href="/">
          <Button className="bg-primary text-white hover:bg-primary/90 font-serif rounded-full px-8" data-testid="button-404-home">
            {backLabel}
          </Button>
        </Link>
      </div>
    </div>
  );
}
