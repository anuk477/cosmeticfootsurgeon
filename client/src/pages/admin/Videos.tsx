import { useState } from "react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Plus, Pencil, Trash2, EyeOff } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import type { Video } from "@shared/schema";
import { extractYouTubeId } from "@shared/youtube";

type VideoForm = {
  title: string;
  youtubeUrl: string;
  description: string;
  visible: boolean;
  displayOrder: number;
};

const emptyForm: VideoForm = { title: "", youtubeUrl: "", description: "", visible: true, displayOrder: 0 };

export default function AdminVideos() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: videos = [], isLoading } = useQuery<Video[]>({
    queryKey: ["/api/admin/videos"],
  });

  const [editing, setEditing] = useState<Video | "new" | null>(null);
  const [form, setForm] = useState<VideoForm>(emptyForm);
  const [deleteTarget, setDeleteTarget] = useState<Video | null>(null);

  const formVideoId = extractYouTubeId(form.youtubeUrl);

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["/api/admin/videos"] });
    queryClient.invalidateQueries({ queryKey: ["/api/videos"] });
  };

  const saveMutation = useMutation({
    mutationFn: () =>
      editing === "new"
        ? apiRequest("POST", "/api/admin/videos", form)
        : apiRequest("PUT", `/api/admin/videos/${(editing as Video).id}`, form),
    onSuccess: () => {
      invalidate();
      toast({ title: editing === "new" ? "Video added" : "Video updated" });
      setEditing(null);
    },
    onError: (err: any) =>
      toast({ title: "Failed to save video", description: err.message, variant: "destructive" }),
  });

  const toggleMutation = useMutation({
    mutationFn: (video: Video) =>
      apiRequest("PUT", `/api/admin/videos/${video.id}`, { visible: !video.visible }),
    onSuccess: (_data, video) => {
      invalidate();
      toast({ title: video.visible ? "Video hidden" : "Video visible" });
    },
    onError: (err: any) =>
      toast({ title: "Failed to update video", description: err.message, variant: "destructive" }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => apiRequest("DELETE", `/api/admin/videos/${id}`),
    onSuccess: () => {
      invalidate();
      toast({ title: "Video deleted" });
      setDeleteTarget(null);
    },
    onError: (err: any) =>
      toast({ title: "Failed to delete video", description: err.message, variant: "destructive" }),
  });

  const openNew = () => {
    setForm(emptyForm);
    setEditing("new");
  };

  const openEdit = (video: Video) => {
    setForm({
      title: video.title,
      youtubeUrl: video.youtubeUrl,
      description: video.description,
      visible: video.visible,
      displayOrder: video.displayOrder,
    });
    setEditing(video);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formVideoId) {
      toast({
        title: "Invalid YouTube link",
        description: "Paste a YouTube video link, e.g. https://www.youtube.com/watch?v=...",
        variant: "destructive",
      });
      return;
    }
    saveMutation.mutate();
  };

  return (
    <AdminLayout>
      <div className="p-8 max-w-4xl">
        <div className="mb-8 flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-serif font-semibold text-primary">Videos</h1>
            <p className="text-muted-foreground mt-1">
              YouTube videos shown on the Videos page. Hidden videos stay saved but are not shown to visitors.
            </p>
          </div>
          <Button onClick={openNew} className="bg-primary text-white gap-2 shrink-0" data-testid="button-add-video">
            <Plus className="w-4 h-4" /> Add Video
          </Button>
        </div>

        <div className="bg-white rounded-xl border border-border divide-y divide-border">
          {isLoading ? (
            <p className="text-muted-foreground text-sm p-6">Loading...</p>
          ) : videos.length === 0 ? (
            <p className="text-muted-foreground text-sm p-6">No videos yet. Add your first video.</p>
          ) : (
            videos.map((v) => {
              const videoId = extractYouTubeId(v.youtubeUrl);
              return (
                <div key={v.id} className={`p-5 flex gap-4 ${v.visible ? "" : "opacity-60"}`} data-testid={`row-video-${v.id}`}>
                  {videoId && (
                    <img
                      src={`https://img.youtube.com/vi/${videoId}/mqdefault.jpg`}
                      alt={v.title}
                      className="w-28 h-16 object-cover rounded-md shrink-0 border border-border"
                      data-testid={`img-video-thumb-${v.id}`}
                    />
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <span className="font-medium text-foreground" data-testid={`text-video-title-${v.id}`}>{v.title}</span>
                      {!v.visible && (
                        <span className="inline-flex items-center gap-1 text-xs bg-gray-100 text-muted-foreground px-2 py-0.5 rounded-full">
                          <EyeOff className="w-3 h-3" /> Hidden
                        </span>
                      )}
                    </div>
                    {v.description && (
                      <p className="text-sm text-muted-foreground line-clamp-2" data-testid={`text-video-description-${v.id}`}>{v.description}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <Switch
                      checked={v.visible}
                      onCheckedChange={() => toggleMutation.mutate(v)}
                      disabled={toggleMutation.isPending}
                      data-testid={`switch-video-visible-${v.id}`}
                    />
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => openEdit(v)}
                      data-testid={`button-edit-video-${v.id}`}
                    >
                      <Pencil className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-muted-foreground hover:text-destructive"
                      onClick={() => setDeleteTarget(v)}
                      data-testid={`button-delete-video-${v.id}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      <Dialog open={editing !== null} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing === "new" ? "Add Video" : "Edit Video"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid gap-2">
              <Label htmlFor="video-title">Title</Label>
              <Input
                id="video-title"
                value={form.title}
                onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                placeholder="e.g. Bunion Correction Explained"
                required
                data-testid="input-video-title"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="video-url">YouTube Link</Label>
              <Input
                id="video-url"
                value={form.youtubeUrl}
                onChange={(e) => setForm((p) => ({ ...p, youtubeUrl: e.target.value }))}
                placeholder="https://www.youtube.com/watch?v=..."
                required
                data-testid="input-video-url"
              />
              {form.youtubeUrl.trim() !== "" && !formVideoId && (
                <p className="text-xs text-destructive">
                  This doesn't look like a YouTube link. Paste the full video URL.
                </p>
              )}
              {formVideoId && (
                <img
                  src={`https://img.youtube.com/vi/${formVideoId}/mqdefault.jpg`}
                  alt="Video preview"
                  className="w-40 rounded-md border border-border"
                  data-testid="img-video-form-preview"
                />
              )}
            </div>
            <div className="grid gap-2">
              <Label htmlFor="video-description">Description (optional)</Label>
              <Textarea
                id="video-description"
                value={form.description}
                onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                className="min-h-[80px]"
                data-testid="input-video-description"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="video-order">Display Order</Label>
                <Input
                  id="video-order"
                  type="number"
                  value={form.displayOrder}
                  onChange={(e) => setForm((p) => ({ ...p, displayOrder: Number(e.target.value) || 0 }))}
                  data-testid="input-video-order"
                />
              </div>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-border p-3">
              <div>
                <p className="text-sm font-medium">Visible on website</p>
                <p className="text-xs text-muted-foreground">Turn off to hide without deleting</p>
              </div>
              <Switch
                checked={form.visible}
                onCheckedChange={(v) => setForm((p) => ({ ...p, visible: v }))}
                data-testid="switch-video-form-visible"
              />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <Button type="button" variant="outline" onClick={() => setEditing(null)} data-testid="button-cancel-video">
                Cancel
              </Button>
              <Button type="submit" className="bg-primary text-white" disabled={saveMutation.isPending} data-testid="button-save-video">
                {saveMutation.isPending ? "Saving..." : "Save Video"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this video?</AlertDialogTitle>
            <AlertDialogDescription>
              "{deleteTarget?.title}" will be removed from the website. The video itself stays on YouTube. If you just
              want to take it off the website, hide it instead.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-delete-video">Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
              data-testid="button-confirm-delete-video"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AdminLayout>
  );
}
