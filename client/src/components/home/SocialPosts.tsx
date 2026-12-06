import { ExternalLink } from "lucide-react";
import { useSiteSettings } from "@/hooks/use-settings";
import { InstagramPost } from "./InstagramPost";
import {
  parseSocialPosts, selectedInstagramPosts, selectedTikToks, type SocialPost,
} from "@shared/social-posts";

function PostCard({ post, position }: { post: SocialPost; position: number }) {
  const platform = post.platform === "instagram" ? "Instagram" : "TikTok";

  return (
    <article className="min-w-0 overflow-hidden rounded-xl border border-border bg-white">
      {post.platform === "instagram" ? (
        <InstagramPost url={post.url} />
      ) : (
        <iframe
          src={post.embedUrl}
          title={`${platform} post ${position} from Cosmetic Foot Surgery`}
          className="h-[580px] w-full border-0"
          loading="eager"
          allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      )}
      <div className="border-t border-border p-4">
        <a href={post.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-sm font-medium text-primary underline-offset-4 hover:underline">
          Open on {platform}<ExternalLink className="h-4 w-4" aria-hidden="true" />
        </a>
        <p className="mt-2 text-xs text-muted-foreground">Not displaying? Open the post directly.</p>
      </div>
    </article>
  );
}

export function SocialPosts() {
  const settings = useSiteSettings();
  const tiktoks = parseSocialPosts(settings.home_tiktok_posts ?? selectedTikToks, "tiktok").posts;
  const instagram = parseSocialPosts(settings.home_instagram_posts ?? selectedInstagramPosts, "instagram").posts;
  if (!tiktoks.length && !instagram.length) return null;

  return (
    <section className="border-t border-border/50 py-16 md:py-24" aria-labelledby="social-posts-heading" data-testid="section-social-posts">
      <div className="container mx-auto px-4 md:px-6">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <h2 id="social-posts-heading" className="font-serif text-3xl text-primary md:text-4xl">From our social channels</h2>
          <p className="mt-4 text-muted-foreground">Selected posts from our Instagram and TikTok.</p>
        </div>
        {[
          { name: "TikTok", posts: tiktoks },
          { name: "Instagram", posts: instagram },
        ].filter(({ posts }) => posts.length).map(({ name, posts }) => (
          <div key={name} className="mb-12 last:mb-0">
            <h3 className="mb-5 font-serif text-2xl text-primary">{name}</h3>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 2xl:grid-cols-4">
              {posts.map((post, index) => <PostCard key={`${post.platform}-${post.id}`} post={post} position={index + 1} />)}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
