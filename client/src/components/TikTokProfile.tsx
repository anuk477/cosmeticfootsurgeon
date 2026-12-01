import { useEffect, useRef, useState } from "react";

const profileUrl = "https://www.tiktok.com/@cosmeticfootsurgery";

export function TikTokProfile() {
  const container = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const host = container.current;
    if (!host) return;
    let cancelled = false;
    setFailed(false);

    const quote = document.createElement("blockquote");
    quote.className = "tiktok-embed";
    quote.setAttribute("cite", profileUrl);
    quote.setAttribute("data-unique-id", "cosmeticfootsurgery");
    quote.setAttribute("data-embed-type", "creator");
    quote.setAttribute("data-embed-from", "oembed");
    quote.style.cssText = "width:100%;max-width:780px;min-width:288px;margin:0 auto;";
    const section = document.createElement("section");
    const link = document.createElement("a");
    link.href = profileUrl;
    link.textContent = "Watch @cosmeticfootsurgery on TikTok";
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    section.appendChild(link);
    quote.appendChild(section);

    const script = document.createElement("script");
    script.src = "https://www.tiktok.com/embed.js";
    script.async = true;
    script.onerror = () => { if (!cancelled) setFailed(true); };
    host.replaceChildren(quote, script);

    return () => {
      cancelled = true;
      host.replaceChildren();
    };
  }, []);

  return (
    <section className="py-12 md:py-16" aria-labelledby="tiktok-videos-heading">
      <div className="container mx-auto px-4 md:px-6">
        <div className="mx-auto mb-6 max-w-2xl text-center">
          <h2 id="tiktok-videos-heading" className="font-serif text-2xl md:text-3xl">Latest videos from TikTok</h2>
          <p className="mt-3 text-muted-foreground">Watch our recent videos from @cosmeticfootsurgery.</p>
        </div>
        <div ref={container} className="mx-auto w-full max-w-[780px]" />
        {failed && <p role="status" className="mt-4 text-center text-sm text-muted-foreground">TikTok couldn’t load. Use the link below to watch our videos.</p>}
        <p className="mt-6 text-center">
          <a href={profileUrl} target="_blank" rel="noopener noreferrer" className="font-medium text-primary underline underline-offset-4">Watch all our videos on TikTok</a>
        </p>
      </div>
    </section>
  );
}

