import { useEffect, useRef, useState } from "react";

declare global {
  interface Window {
    instgrm?: { Embeds: { process(): void } };
  }
}

let embedScript: Promise<void> | undefined;

function loadInstagramScript(): Promise<void> {
  if (window.instgrm) return Promise.resolve();
  if (embedScript) return embedScript;
  embedScript = new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://www.instagram.com/embed.js";
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      script.remove();
      embedScript = undefined;
      reject(new Error("Instagram embed script could not load"));
    };
    document.body.appendChild(script);
  });
  return embedScript;
}

export function InstagramPost({ url }: { url: string }) {
  const container = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const host = container.current;
    if (!host) return;
    let cancelled = false;
    setFailed(false);

    // Let Instagram own this subtree: its script replaces the blockquote with
    // a scrolling="no" iframe and updates its height as the post content loads.
    const quote = document.createElement("blockquote");
    quote.className = "instagram-media";
    quote.setAttribute("data-instgrm-permalink", url);
    quote.setAttribute("data-instgrm-version", "14");
    quote.style.cssText = "width:100%;max-width:540px;min-width:0;margin:0;";
    const link = document.createElement("a");
    link.href = url;
    link.textContent = "View this post on Instagram";
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    quote.appendChild(link);
    host.replaceChildren(quote);

    loadInstagramScript().then(() => {
      if (!cancelled) {
        if (!window.instgrm) throw new Error("Instagram embed unavailable");
        window.instgrm.Embeds.process();
      }
    }).catch(() => {
      if (!cancelled) setFailed(true);
    });

    return () => {
      cancelled = true;
      host.replaceChildren();
    };
  }, [url]);

  return (
    <div className="mx-auto w-full max-w-[540px]">
      <div ref={container} />
      {failed && <p role="status" className="p-4 text-sm text-muted-foreground">Instagram couldn’t load. Use the link below to view the post.</p>}
    </div>
  );
}