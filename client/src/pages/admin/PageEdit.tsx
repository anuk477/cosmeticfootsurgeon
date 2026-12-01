import { useEffect, useState } from "react";
import { useRoute, useLocation, Link } from "wouter";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { RichTextEditor } from "@/components/admin/RichTextEditor";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Save } from "lucide-react";

export default function PageEdit() {
  const [, paramsEdit] = useRoute("/admin/pages/:id");
  const isNew = paramsEdit?.id === "new";
  const id = isNew ? null : paramsEdit?.id;

  const [, navigate] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [form, setForm] = useState({
    id: "",
    title: "",
    content: "",
    metaTitle: "",
    metaDescription: "",
    showInNav: true,
    displayOrder: 0,
  });

  const { data: page, isLoading } = useQuery<any>({
    queryKey: [`/api/admin/pages/${id}`],
    enabled: !!id,
  });

  useEffect(() => {
    if (page) {
      setForm({
        id: page.id,
        title: page.title,
        content: page.content,
        metaTitle: page.metaTitle || "",
        metaDescription: page.metaDescription || "",
        showInNav: !!page.showInNav,
        displayOrder: page.displayOrder || 0,
      });
    }
  }, [page]);

  const saveMutation = useMutation({
    mutationFn: async (data: typeof form) => {
      if (isNew) {
        return apiRequest("POST", "/api/admin/pages", data);
      } else {
        const { id: _, ...rest } = data;
        return apiRequest("PUT", `/api/admin/pages/${id}`, rest);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/pages"] });
      queryClient.invalidateQueries({ queryKey: ["/api/pages"] });
      if (id) {
        queryClient.invalidateQueries({ queryKey: [`/api/admin/pages/${id}`] });
        queryClient.invalidateQueries({ queryKey: [`/api/pages/${id}`] });
      }
      toast({ title: isNew ? "Page created" : "Page saved" });
      if (isNew) navigate("/admin/pages");
    },
    onError: (err: any) => toast({ title: "Save failed", description: err.message, variant: "destructive" }),
  });

  const set = (key: string, value: any) => setForm((p) => ({ ...p, [key]: value }));

  const slugify = (value: string) =>
    value
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .trim()
      .replace(/[\s-]+/g, "-");

  if (!isNew && isLoading) {
    return <AdminLayout><div className="p-8 text-muted-foreground">Loading...</div></AdminLayout>;
  }

  return (
    <AdminLayout>
      <div className="p-8 max-w-4xl">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Link href="/admin/pages">
              <Button variant="ghost" size="sm" className="gap-2" data-testid="button-back-pages">
                <ArrowLeft className="w-4 h-4" /> Pages
              </Button>
            </Link>
            <h1 className="text-2xl font-serif font-semibold text-primary">
              {isNew ? "New Page" : form.title || "Edit Page"}
            </h1>
          </div>
          <Button
            className="bg-primary text-white hover:bg-primary/90 gap-2"
            onClick={() => saveMutation.mutate(form)}
            disabled={saveMutation.isPending}
            data-testid="button-save-page"
          >
            <Save className="w-4 h-4" />
            {saveMutation.isPending ? "Saving..." : "Save Changes"}
          </Button>
        </div>

        <Tabs defaultValue="content">
          <TabsList className="mb-6">
            <TabsTrigger value="content">Content</TabsTrigger>
            <TabsTrigger value="seo">SEO</TabsTrigger>
          </TabsList>

          <TabsContent value="content" className="space-y-6">
            <div className="grid gap-2">
              <Label htmlFor="title">Title *</Label>
              <Input
                id="title"
                value={form.title}
                onChange={(e) => {
                  const title = e.target.value;
                  setForm((p) => ({
                    ...p,
                    title,
                    ...(isNew && (p.id === "" || p.id === slugify(p.title)) ? { id: slugify(title) } : {}),
                  }));
                }}
                required
                data-testid="input-page-title"
              />
            </div>
            {isNew && (
              <div className="grid gap-2">
                <Label htmlFor="slug">
                  URL Slug <span className="text-muted-foreground text-xs">(the page will live at /your-slug)</span>
                </Label>
                <Input
                  id="slug"
                  value={form.id}
                  onChange={(e) => set("id", slugify(e.target.value))}
                  placeholder="my-new-page"
                  data-testid="input-page-slug"
                />
                {form.id && (
                  <p className="text-xs text-muted-foreground">
                    This page will be available at <code className="bg-muted px-1.5 py-0.5 rounded">/{form.id}</code>
                  </p>
                )}
              </div>
            )}
            <div className="grid gap-2">
              <Label>Page Content</Label>
              <RichTextEditor value={form.content} onChange={(v) => set("content", v)} minHeight="400px" />
            </div>
            <div className="flex items-center justify-between rounded-lg border border-border p-4">
              <div>
                <Label htmlFor="showInNav" className="cursor-pointer">Show in navigation menu</Label>
                <p className="text-xs text-muted-foreground mt-1">
                  When on, a link to this page appears in the site's main menu and mobile menu.
                </p>
              </div>
              <Switch
                id="showInNav"
                checked={form.showInNav}
                onCheckedChange={(v) => set("showInNav", v)}
                data-testid="switch-show-in-nav"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="order">Menu Order</Label>
              <Input
                id="order"
                type="number"
                value={form.displayOrder}
                onChange={(e) => set("displayOrder", parseInt(e.target.value) || 0)}
                className="w-24"
                data-testid="input-page-order"
              />
              <p className="text-xs text-muted-foreground">Lower numbers appear first in the menu.</p>
            </div>
          </TabsContent>

          <TabsContent value="seo" className="space-y-6">
            <div className="bg-muted/30 rounded-lg p-4 text-sm text-muted-foreground">
              SEO settings control how this page appears in search engine results. Leave blank to use global defaults.
            </div>
            <div className="grid gap-2">
              <Label htmlFor="metaTitle">Meta Title</Label>
              <Input
                id="metaTitle"
                value={form.metaTitle}
                onChange={(e) => set("metaTitle", e.target.value)}
                placeholder="Page Name | Cosmetic Foot Surgery"
                data-testid="input-meta-title"
              />
              <p className="text-xs text-muted-foreground">{form.metaTitle.length}/60 characters recommended</p>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="metaDesc">Meta Description</Label>
              <Textarea
                id="metaDesc"
                value={form.metaDescription}
                onChange={(e) => set("metaDescription", e.target.value)}
                className="min-h-[100px]"
                placeholder="A brief description of this page for search engines..."
                data-testid="input-meta-description"
              />
              <p className="text-xs text-muted-foreground">{form.metaDescription.length}/160 characters recommended</p>
            </div>

            <div className="border border-border rounded-lg p-4 bg-white">
              <p className="text-xs font-semibold text-muted-foreground uppercase mb-3">Search Result Preview</p>
              <p className="text-blue-600 text-sm font-medium truncate">{form.metaTitle || form.title || "Page Title"}</p>
              <p className="text-green-700 text-xs">cosmeticfootsurgeon.co.uk/{id || form.id || "slug"}</p>
              <p className="text-sm text-gray-600 mt-0.5 line-clamp-2">{form.metaDescription || "Meta description will appear here."}</p>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </AdminLayout>
  );
}
