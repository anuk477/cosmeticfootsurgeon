export const videosPageTikTokIds = [
  "7531736757910392086",
  "7713988315199868182",
  "7689439036506705174",
  "7685773896133479702",
  "7664613242190449923",
  "7597820597850115350",
  "7632672280807574806",
  "7658646227084446998",
  "7667891717470784790",
  "7648258481216179478",
];

export type SocialPlatform = "instagram" | "tiktok";
export type SocialPost = { platform: SocialPlatform; id: string; url: string; embedUrl: string };

export const selectedTikToks = [
  "https://www.tiktok.com/@cosmeticfootsurgery/video/7566688650293939478",
  "https://www.tiktok.com/@cosmeticfootsurgery/video/7548017278843931926",
  "https://www.tiktok.com/@cosmeticfootsurgery/video/7686141224390053142",
  "https://www.tiktok.com/@cosmeticfootsurgery/video/7685773896133479702",
].join("\n");

export const selectedInstagramPosts = [
  "https://www.instagram.com/cosmeticfootsurgery/p/Dc0kii_uYxc/",
  "https://www.instagram.com/cosmeticfootsurgery/p/Dcv7uUMseLB/",
  "https://www.instagram.com/cosmeticfootsurgery/p/DcivFvbMb2i/",
  "https://www.instagram.com/cosmeticfootsurgery/p/Dcd0c6esxX_/",
].join("\n");

export function parseSocialPost(input: string, platform: SocialPlatform): SocialPost | null {
  try {
    const url = new URL(input.trim());
    if (url.protocol !== "https:" || url.username || url.password || url.port) return null;
    if (platform === "tiktok") {
      if (!["www.tiktok.com", "tiktok.com"].includes(url.hostname)) return null;
      const match = url.pathname.match(/^\/(@[\w.-]+)\/video\/(\d+)\/?$/);
      if (!match) return null;
      return {
        platform, id: match[2],
        url: `https://www.tiktok.com/${match[1]}/video/${match[2]}`,
        embedUrl: `https://www.tiktok.com/player/v1/${match[2]}?autoplay=1&muted=1`,
      };
    }
    if (!["www.instagram.com", "instagram.com"].includes(url.hostname)) return null;
    const match = url.pathname.match(/^\/(?:[\w.]+\/)?(p|reel|tv)\/([A-Za-z0-9_-]+)\/?$/);
    if (!match) return null;
    const canonical = `https://www.instagram.com/${match[1]}/${match[2]}/`;
    return { platform, id: match[2], url: canonical, embedUrl: `${canonical}embed/` };
  } catch {
    return null;
  }
}

export function parseSocialPosts(value: string, platform: SocialPlatform) {
  const posts: SocialPost[] = [];
  const invalidLines: number[] = [];
  const seen = new Set<string>();
  value.split(/\r?\n/).forEach((line, index) => {
    if (!line.trim()) return;
    const post = parseSocialPost(line, platform);
    if (!post) invalidLines.push(index + 1);
    else if (!seen.has(post.id)) {
      seen.add(post.id);
      posts.push(post);
    }
  });
  return { posts, invalidLines };
}
