export const isStaticPreview = import.meta.env.VITE_STATIC_PREVIEW === "true";

export function siteAsset(url: string) {
  const base = import.meta.env.BASE_URL.replace(/\/$/, "");
  if (base && url.startsWith(`${base}/`)) return url;
  return url.startsWith("/") && !url.startsWith("//")
    ? `${base}${url}`
    : url;
}

export function siteHtml(html: string) {
  return html.replace(/\b(href|src)=(['"])(\/(?!\/)[^'"]*)\2/g,
    (_match, attribute, quote, url) => `${attribute}=${quote}${siteAsset(url)}${quote}`);
}
