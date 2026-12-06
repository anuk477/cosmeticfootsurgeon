import assert from "node:assert/strict";
import { test } from "node:test";
import { parseSocialPost, parseSocialPosts, selectedInstagramPosts, selectedTikToks } from "./social-posts";

test("all eight selected posts produce platform embed URLs", () => {
  const tt = parseSocialPosts(selectedTikToks, "tiktok");
  const ig = parseSocialPosts(selectedInstagramPosts, "instagram");
  assert.equal(tt.posts.length, 4);
  assert.equal(ig.posts.length, 4);
  assert.deepEqual(tt.invalidLines, []);
  assert.deepEqual(ig.invalidLines, []);
  assert.equal(tt.posts[0].embedUrl, "https://www.tiktok.com/player/v1/7566688650293939478?autoplay=1&muted=1");
  assert.equal(ig.posts[0].embedUrl, "https://www.instagram.com/p/Dc0kii_uYxc/embed/");
  assert.equal(ig.posts[3].embedUrl, "https://www.instagram.com/p/Dcd0c6esxX_/embed/");
});

test("normalizes Instagram account paths, removes duplicates and tracking queries", () => {
  const result = parseSocialPosts(`${selectedInstagramPosts}\nhttps://instagram.com/p/Dc0kii_uYxc/?tracking=test`, "instagram");
  assert.equal(result.posts.length, 4);
  assert.equal(result.posts[0].url, "https://www.instagram.com/p/Dc0kii_uYxc/");
  assert.equal(parseSocialPost("https://instagram.com/reel/example_123/", "instagram")?.id, "example_123");
});

test("empty lists hide a platform, invalid links report their lines", () => {
  assert.deepEqual(parseSocialPosts("\n ", "tiktok"), { posts: [], invalidLines: [] });
  assert.deepEqual(parseSocialPosts("\nnot a url", "instagram").invalidLines, [2]);
  for (const url of [
    "javascript:alert(1)", "https://www.instagram.com.evil.test/p/abc/",
    "http://instagram.com/p/abc/", "https://user@instagram.com/p/abc/",
    "https://instagram.com:8080/p/abc/", "https://instagram.com/profile/",
    "https://tiktok.com/@account/video/123",
  ]) assert.equal(parseSocialPost(url, "instagram"), null);
});

test("four Instagram slots preserve order and support replacement and removal", () => {
  const slots = selectedInstagramPosts.split("\n");
  assert.equal(parseSocialPosts(slots.join("\n"), "instagram").posts.length, 4);
  slots[1] = "https://www.instagram.com/reel/Replacement/";
  assert.equal(parseSocialPosts(slots.join("\n"), "instagram").posts[1].id, "Replacement");
  slots[0] = "";
  const remaining = parseSocialPosts(slots.join("\n"), "instagram");
  assert.equal(remaining.posts.length, 3);
  assert.equal(remaining.posts[0].id, "Replacement");
  assert.equal(remaining.posts[2].id, "Dcd0c6esxX_");
});
