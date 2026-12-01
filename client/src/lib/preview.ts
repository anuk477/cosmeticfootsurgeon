export const isStaticPreview = import.meta.env.VITE_STATIC_PREVIEW === "true";

export function siteAsset(url: string) {
  return url.startsWith("/") && !url.startsWith("//")
    ? `${import.meta.env.BASE_URL.replace(/\/$/, "")}${url}`
    : url;
}

export function siteHtml(html: string) {
  return html.replace(/\b(href|src)=(['"])(\/(?!\/)[^'"]*)\2/g,
    (_match, attribute, quote, url) => `${attribute}=${quote}${siteAsset(url)}${quote}`);
}
