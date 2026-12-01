import { useEffect, useRef, useState } from "react";
import { useRoute, useLocation } from "wouter";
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
import { compressImageIfNeeded } from "@/lib/compress-image";
import { decodedPathSegment, pathSegment } from "@/lib/url";
import { ArrowLeft, Save, Plus, Trash2, ChevronLeft, ChevronRight, Upload, Loader2 } from "lucide-react";
import { Link } from "wouter";

export default function TreatmentEdit() {
  const [matchEdit, paramsEdit] = useRoute("/admin/treatments/:id");
  const isNew = paramsEdit?.id === "new";
  const id = isNew ? null : decodedPathSegment(paramsEdit?.id);

  const [, navigate] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [form, setForm] = useState({
    id: "",
    title: "",
    shortDescription: "",
    content: "",
    metaTitle: "",
    metaDescription: "",
    displayOrder: 0,
    images: [] as string[],
  });
  const [newImageUrl, setNewImageUrl] = useState("");
  const [uploadingCount, setUploadingCount] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data: treatment, isLoading } = useQuery<any>({
    queryKey: [`/api/admin/treatments/${id ? pathSegment(id) : ""}`],
    enabled: !!id,
  });

  useEffect(() => {
    if (treatment) {
      setForm({
        id: treatment.id,
        title: treatment.title,
        shortDescription: treatment.shortDescription,
        content: treatment.content,
        metaTitle: treatment.metaTitle || "",
        metaDescription: treatment.metaDescription || "",
        displayOrder: treatment.displayOrder || 0,
        images: Array.isArray(treatment.images) ? treatment.images : [],
      });
    }
  }, [treatment]);

  const saveMutation = useMutation({
    mutationFn: async (data: typeof form) => {
      if (isNew) {
        return apiRequest("POST", "/api/admin/treatments", data);
      } else {
        const { id: _, ...rest } = data;
        return apiRequest("PUT", `/api/admin/treatments/${pathSegment(id!)}`, rest);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/treatments"] });
      queryClient.invalidateQueries({ queryKey: ["/api/treatments"] });
      if (id) {
        queryClient.invalidateQueries({ queryKey: [`/api/admin/treatments/${pathSegment(id)}`] });
        queryClient.invalidateQueries({ queryKey: [`/api/treatments/${pathSegment(id)}`] });
      }
      toast({ title: isNew ? "Treatment created" : "Treatment saved" });
      if (isNew) navigate("/admin/treatments");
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

  const addImage = () => {
    const url = newImageUrl.trim();
    if (!url) return;
    setForm((p) => ({ ...p, images: [...p.images, url] }));
    setNewImageUrl("");
  };

  const removeImage = (index: number) =>
    setForm((p) => ({ ...p, images: p.images.filter((_, i) => i !== index) }));

  const uploadImageFile = async (original: File): Promise<string> => {
    if (!original.type.startsWith("image/")) throw new Error(`${original.name} is not an image`);
    const file = await compressImageIfNeeded(original);
    if (file.size > 10 * 1024 * 1024)
      throw new Error(`${original.name} is too large even after compression (max 10MB)`);

    const reqRes = await fetch("/api/admin/uploads/request-url", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ name: file.name, size: file.size, contentType: file.type }),
    });
    if (!reqRes.ok) throw new Error("Could not start the upload");
    const { uploadURL, objectPath } = await reqRes.json();

    const putRes = await fetch(uploadURL, {
      method: "PUT",
      headers: { "Content-Type": file.type },
      body: file,
    });
    if (!putRes.ok) throw new Error(`Upload of ${file.name} failed`);

    const finRes = await fetch("/api/admin/uploads/finalize", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ objectPath }),
    });
    if (!finRes.ok) throw new Error(`Could not finish the upload of ${file.name}`);
    const { objectPath: finalPath } = await finRes.json();
    return finalPath;
  };

  const handleFilesSelected = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const list = Array.from(files);
    setUploadingCount(list.length);
    let added = 0;
    const failures: string[] = [];
    for (const file of list) {
      try {
        const path = await uploadImageFile(file);
        setForm((p) => ({ ...p, images: [...p.images, path] }));
        added++;
      } catch (err: any) {
        failures.push(err.message || file.name);
      }
      setUploadingCount((c) => Math.max(0, c - 1));
    }
    setUploadingCount(0);
    if (failures.length > 0) {
      toast({
        title: added > 0 ? `${added} uploaded, ${failures.length} failed` : "Upload failed",
        description: failures.join("; "),
        variant: "destructive",
      });
    } else {
      toast({
        title: added === 1 ? "Photo uploaded" : `${added} photos uploaded`,
        description: "Remember to press Save to publish the changes.",
      });
    }
  };

  const moveImage = (index: number, dir: -1 | 1) =>
    setForm((p) => {
      const next = [...p.images];
      const target = index + dir;
      if (target < 0 || target >= next.length) return p;
      [next[index], next[target]] = [next[target], next[index]];
      return { ...p, images: next };
    });

  if (!isNew && isLoading) {
    return <AdminLayout><div className="p-8 text-muted-foreground">Loading...</div></AdminLayout>;
  }

  return (
    <AdminLayout>
      <div className="p-8 max-w-4xl">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Link href="/admin/treatments">
              <Button variant="ghost" size="sm" className="gap-2">
                <ArrowLeft className="w-4 h-4" /> Treatments
              </Button>
            </Link>
            <h1 className="text-2xl font-serif font-semibold text-primary">
              {isNew ? "New Treatment" : form.title || "Edit Treatment"}
            </h1>
          </div>
          <Button
            className="bg-primary text-white hover:bg-primary/90 gap-2"
            onClick={() => saveMutation.mutate(form)}
            disabled={saveMutation.isPending || uploadingCount > 0}
          >
            <Save className="w-4 h-4" />
            {saveMutation.isPending ? "Saving..." : "Save Changes"}
          </Button>
        </div>

        <Tabs defaultValue="content">
          <TabsList className="mb-6">
            <TabsTrigger value="content">Content</TabsTrigger>
            <TabsTrigger value="images" data-testid="tab-images">
              Images{form.images.length > 0 ? ` (${form.images.length})` : ""}
            </TabsTrigger>
            <TabsTrigger value="seo">SEO</TabsTrigger>
          </TabsList>

          <TabsContent value="content" className="space-y-6">
            {isNew && (
              <div className="grid gap-2">
                <Label htmlFor="slug">URL Slug <span className="text-muted-foreground text-xs">(e.g. bunion-surgery)</span></Label>
                <Input
                  id="slug"
                  value={form.id}
                  onChange={(e) => set("id", slugify(e.target.value))}
                  placeholder="my-treatment-name"
                />
              </div>
            )}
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
                    ...(isNew && (p.id === "" || p.id === slugify(p.title))
                      ? { id: slugify(title) }
                      : {}),
                  }));
                }}
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="shortDesc">Short Description <span className="text-muted-foreground text-xs">(shown on cards)</span></Label>
              <Textarea id="shortDesc" value={form.shortDescription} onChange={(e) => set("shortDescription", e.target.value)} className="min-h-[80px]" />
            </div>
            <div className="grid gap-2">
              <Label>Page Content</Label>
              <RichTextEditor value={form.content} onChange={(v) => set("content", v)} minHeight="400px" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="order">Display Order</Label>
              <Input id="order" type="number" value={form.displayOrder} onChange={(e) => set("displayOrder", parseInt(e.target.value) || 0)} className="w-24" />
            </div>
          </TabsContent>

          <TabsContent value="images" className="space-y-6">
            <div className="bg-muted/30 rounded-lg p-4 text-sm text-muted-foreground">
              These photos appear in the "Before &amp; After Gallery" on the treatment page, in the order shown below. The first image is shown first. Use the arrows to reorder, or remove any you don't want to display.
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                className="gap-2"
                disabled={uploadingCount > 0}
                onClick={() => fileInputRef.current?.click()}
                data-testid="button-upload-images"
              >
                {uploadingCount > 0 ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Uploading{uploadingCount > 1 ? ` (${uploadingCount} left)` : "..."}
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4" /> Upload photos
                  </>
                )}
              </Button>
              <span className="text-xs text-muted-foreground">
                JPG or PNG. Large photos are automatically resized before upload. You can select several at once.
              </span>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                data-testid="input-upload-images"
                onChange={(e) => {
                  handleFilesSelected(e.target.files);
                  e.target.value = "";
                }}
              />
            </div>

            <div className="flex items-end gap-2">
              <div className="grid gap-2 flex-1">
                <Label htmlFor="newImage">Or add image by URL or path</Label>
                <Input
                  id="newImage"
                  data-testid="input-image-url"
                  value={newImageUrl}
                  onChange={(e) => setNewImageUrl(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addImage();
                    }
                  }}
                  placeholder="/treatments/bunion-surgery/bunion-surgery-1.jpg"
                />
              </div>
              <Button
                type="button"
                variant="outline"
                className="gap-2"
                onClick={addImage}
                data-testid="button-add-image"
              >
                <Plus className="w-4 h-4" /> Add
              </Button>
            </div>

            {form.images.length === 0 ? (
              <div className="border border-dashed border-border rounded-lg p-10 text-center text-sm text-muted-foreground">
                No images yet. Add one above to start the gallery.
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {form.images.map((src, i) => (
                  <div
                    key={`${src}-${i}`}
                    className="group relative rounded-lg overflow-hidden border border-border bg-slate-100"
                    data-testid={`card-image-${i}`}
                  >
                    <div className="aspect-square">
                      <img
                        src={src}
                        alt={`Image ${i + 1}`}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).style.opacity = "0.3";
                        }}
                      />
                    </div>
                    <div className="absolute top-1 left-1 bg-black/60 text-white text-xs rounded px-1.5 py-0.5">
                      {i + 1}
                    </div>
                    <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-1 bg-black/55 p-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                      <div className="flex gap-1">
                        <button
                          type="button"
                          onClick={() => moveImage(i, -1)}
                          disabled={i === 0}
                          aria-label="Move earlier"
                          data-testid={`button-image-up-${i}`}
                          className="text-white disabled:opacity-30 hover:text-primary-foreground"
                        >
                          <ChevronLeft className="w-5 h-5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveImage(i, 1)}
                          disabled={i === form.images.length - 1}
                          aria-label="Move later"
                          data-testid={`button-image-down-${i}`}
                          className="text-white disabled:opacity-30 hover:text-primary-foreground"
                        >
                          <ChevronRight className="w-5 h-5" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeImage(i)}
                        aria-label="Remove image"
                        data-testid={`button-image-remove-${i}`}
                        className="text-white hover:text-red-400"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="seo" className="space-y-6">
            <div className="bg-muted/30 rounded-lg p-4 text-sm text-muted-foreground">
              SEO settings control how this page appears in search engine results. Leave blank to use global defaults.
            </div>
            <div className="grid gap-2">
              <Label htmlFor="metaTitle">Meta Title</Label>
              <Input id="metaTitle" value={form.metaTitle} onChange={(e) => set("metaTitle", e.target.value)} placeholder="Treatment Name | Cosmetic Foot Surgery" />
              <p className="text-xs text-muted-foreground">{form.metaTitle.length}/60 characters recommended</p>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="metaDesc">Meta Description</Label>
              <Textarea id="metaDesc" value={form.metaDescription} onChange={(e) => set("metaDescription", e.target.value)} className="min-h-[100px]" placeholder="A brief description of this treatment for search engines..." />
              <p className="text-xs text-muted-foreground">{form.metaDescription.length}/160 characters recommended</p>
            </div>

            <div className="border border-border rounded-lg p-4 bg-white">
              <p className="text-xs font-semibold text-muted-foreground uppercase mb-3">Search Result Preview</p>
              <p className="text-blue-600 text-sm font-medium truncate">{form.metaTitle || form.title || "Page Title"}</p>
              <p className="text-green-700 text-xs">cosmeticfootsurgeon.co.uk/treatment/{id || "slug"}</p>
              <p className="text-sm text-gray-600 mt-0.5 line-clamp-2">{form.metaDescription || form.shortDescription || "Meta description will appear here."}</p>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </AdminLayout>
  );
}
