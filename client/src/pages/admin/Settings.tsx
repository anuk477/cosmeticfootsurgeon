import { useState, useEffect } from "react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { RichTextEditor } from "@/components/admin/RichTextEditor";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Save } from "lucide-react";
import { parseSocialPosts, type SocialPlatform } from "@shared/social-posts";

const groupLabels: Record<string, string> = {
  general: "General",
  contact: "Contact Info",
  social: "Social Links",
  home: "Home Page",
  about: "About Page",
  videos: "Videos Page",
  treatments: "Treatment Pages",
  seo: "SEO",
};

export default function AdminSettings() {
  const { data: settingsArr = [], isLoading } = useQuery<any[]>({ queryKey: ["/api/admin/settings"] });
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [values, setValues] = useState<Record<string, string>>({});
  const [dirty, setDirty] = useState(false);

  const [passwordForm, setPasswordForm] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [pwLoading, setPwLoading] = useState(false);

  useEffect(() => {
    if (settingsArr.length > 0) {
      const map: Record<string, string> = {};
      settingsArr.forEach((s: any) => { map[s.key] = s.value; });
      setValues(map);
    }
  }, [settingsArr]);

  const set = (key: string, val: string) => {
    setValues((p) => ({ ...p, [key]: val }));
    setDirty(true);
  };

  const saveMutation = useMutation({
    mutationFn: () => {
      for (const platform of ["instagram", "tiktok"] as SocialPlatform[]) {
        const { invalidLines } = parseSocialPosts(values[`home_${platform}_posts`] ?? "", platform);
        if (invalidLines.length) throw new Error(`Check the ${platform} post URL on line ${invalidLines.join(", ")}. Use full HTTPS post links, one per line.`);
      }
      return apiRequest("PUT", "/api/admin/settings", values);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/settings"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/settings"] });
      toast({ title: "Settings saved" });
      setDirty(false);
    },
    onError: (error: Error) => toast({ title: "Failed to save", description: error.message, variant: "destructive" }),
  });

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast({ title: "Passwords do not match", variant: "destructive" });
      return;
    }
    setPwLoading(true);
    try {
      const res = await fetch("/api/admin/password", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword: passwordForm.currentPassword, newPassword: passwordForm.newPassword }),
      });
      if (!res.ok) throw new Error((await res.json()).message);
      toast({ title: "Password changed" });
      setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch (err: any) {
      toast({ title: "Failed to change password", description: err.message, variant: "destructive" });
    } finally {
      setPwLoading(false);
    }
  };

  if (isLoading) return <AdminLayout><div className="p-8 text-muted-foreground">Loading...</div></AdminLayout>;

  const groups = ["general", "contact", "social", "home", "about", "treatments", "videos", "seo"];
  const grouped: Record<string, any[]> = {};
  settingsArr.forEach((s: any) => {
    // Retain legacy summaries in storage, but the homepage now uses rich-text copy.
    if (/^home_feature[1-3]_(title|text)$/.test(s.key)) return;
    if (!grouped[s.group]) grouped[s.group] = [];
    grouped[s.group].push(s);
  });

  const renderField = (s: any) => {
    const val = values[s.key] ?? s.value;
    if (s.key === "home_instagram_posts" || s.key === "home_tiktok_posts") {
      const platform = s.key === "home_instagram_posts" ? "Instagram" : "TikTok";
      const urls = val.split(/\r?\n/);
      return (
        <fieldset key={s.key} className="space-y-4 rounded-lg border border-border p-4">
          <legend className="px-2 font-medium">Homepage {platform} posts</legend>
          <p className="text-sm text-muted-foreground">
            Add or replace up to four selected posts, in display order. Leave a slot blank to remove it.
            Posts display automatically on the homepage after saving. Duplicate links appear only once.
          </p>
          {Array.from({ length: Math.max(4, urls.length) }, (_, index) => (
            <div key={index} className="grid gap-2">
              <Label htmlFor={`${s.key}-${index}`}>{platform} post {index + 1}</Label>
              <Input
                id={`${s.key}-${index}`}
                data-testid={`input-${platform.toLowerCase()}-post-${index + 1}`}
                value={urls[index] ?? ""}
                placeholder={platform === "Instagram" ? "https://www.instagram.com/p/…" : "https://www.tiktok.com/@account/video/…"}
                onChange={(e) => {
                  const next = Array.from({ length: Math.max(4, urls.length) }, (_, i) => urls[i] ?? "");
                  next[index] = e.target.value.trim();
                  set(s.key, next.join("\n"));
                }}
              />
            </div>
          ))}
        </fieldset>
      );
    }
    if (s.fieldType === "html") {
      return (
        <div key={s.key} className="grid gap-2">
          <Label>{s.label}</Label>
          <RichTextEditor value={val} onChange={(v) => set(s.key, v)} minHeight="200px" />
        </div>
      );
    }
    if (s.fieldType === "textarea") {
      return (
        <div key={s.key} className="grid gap-2">
          <Label htmlFor={s.key}>{s.label}</Label>
          <Textarea id={s.key} value={val} onChange={(e) => set(s.key, e.target.value)} className="min-h-[80px]" />
        </div>
      );
    }
    return (
      <div key={s.key} className="grid gap-2">
        <Label htmlFor={s.key}>{s.label}</Label>
        <Input id={s.key} value={val} onChange={(e) => set(s.key, e.target.value)} />
      </div>
    );
  };

  return (
    <AdminLayout>
      <div className="p-8 max-w-3xl">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-serif font-semibold text-primary">Settings & SEO</h1>
            <p className="text-muted-foreground mt-1">Edit site content, contact information, and SEO metadata.</p>
          </div>
          <Button
            className="bg-primary text-white hover:bg-primary/90 gap-2"
            onClick={() => saveMutation.mutate()}
            disabled={saveMutation.isPending || !dirty}
          >
            <Save className="w-4 h-4" />
            {saveMutation.isPending ? "Saving..." : dirty ? "Save Changes" : "Saved"}
          </Button>
        </div>

        <Tabs defaultValue="general">
          <TabsList className="mb-6 flex-wrap h-auto gap-1">
            {groups.filter((g) => grouped[g]?.length > 0).map((g) => (
              <TabsTrigger key={g} value={g}>{groupLabels[g] || g}</TabsTrigger>
            ))}
            <TabsTrigger value="password">Password</TabsTrigger>
          </TabsList>

          {groups.filter((g) => grouped[g]?.length > 0).map((g) => (
            <TabsContent key={g} value={g} className="space-y-6">
              <div className="bg-white rounded-xl border border-border p-6 space-y-6">
                <h2 className="font-semibold text-foreground">{groupLabels[g] || g}</h2>
                {grouped[g].map(renderField)}
              </div>
            </TabsContent>
          ))}

          <TabsContent value="password">
            <div className="bg-white rounded-xl border border-border p-6">
              <h2 className="font-semibold text-foreground mb-6">Change Admin Password</h2>
              <form onSubmit={handlePasswordChange} className="space-y-4 max-w-sm">
                <div className="grid gap-2">
                  <Label htmlFor="currentPassword">Current Password</Label>
                  <Input id="currentPassword" type="password" value={passwordForm.currentPassword} onChange={(e) => setPasswordForm((p) => ({ ...p, currentPassword: e.target.value }))} required />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="newPassword">New Password</Label>
                  <Input id="newPassword" type="password" value={passwordForm.newPassword} onChange={(e) => setPasswordForm((p) => ({ ...p, newPassword: e.target.value }))} required />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="confirmPassword">Confirm New Password</Label>
                  <Input id="confirmPassword" type="password" value={passwordForm.confirmPassword} onChange={(e) => setPasswordForm((p) => ({ ...p, confirmPassword: e.target.value }))} required />
                </div>
                <Button type="submit" className="bg-primary text-white" disabled={pwLoading}>
                  {pwLoading ? "Updating..." : "Update Password"}
                </Button>
              </form>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </AdminLayout>
  );
}
