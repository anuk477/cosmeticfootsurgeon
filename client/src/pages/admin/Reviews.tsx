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
import { Plus, Pencil, Trash2, Star, EyeOff } from "lucide-react";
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
import type { Review } from "@shared/schema";

type ReviewForm = {
  author: string;
  quote: string;
  rating: number;
  visible: boolean;
  displayOrder: number;
};

const emptyForm: ReviewForm = { author: "", quote: "", rating: 5, visible: true, displayOrder: 0 };

export default function AdminReviews() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: reviews = [], isLoading } = useQuery<Review[]>({
    queryKey: ["/api/admin/reviews"],
  });

  const [editing, setEditing] = useState<Review | "new" | null>(null);
  const [form, setForm] = useState<ReviewForm>(emptyForm);
  const [deleteTarget, setDeleteTarget] = useState<Review | null>(null);

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["/api/admin/reviews"] });
    queryClient.invalidateQueries({ queryKey: ["/api/reviews"] });
  };

  const saveMutation = useMutation({
    mutationFn: () =>
      editing === "new"
        ? apiRequest("POST", "/api/admin/reviews", form)
        : apiRequest("PUT", `/api/admin/reviews/${(editing as Review).id}`, form),
    onSuccess: () => {
      invalidate();
      toast({ title: editing === "new" ? "Review added" : "Review updated" });
      setEditing(null);
    },
    onError: (err: any) =>
      toast({ title: "Failed to save review", description: err.message, variant: "destructive" }),
  });

  const toggleMutation = useMutation({
    mutationFn: (review: Review) =>
      apiRequest("PUT", `/api/admin/reviews/${review.id}`, { visible: !review.visible }),
    onSuccess: (_data, review) => {
      invalidate();
      toast({ title: review.visible ? "Review hidden" : "Review visible" });
    },
    onError: (err: any) =>
      toast({ title: "Failed to update review", description: err.message, variant: "destructive" }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => apiRequest("DELETE", `/api/admin/reviews/${id}`),
    onSuccess: () => {
      invalidate();
      toast({ title: "Review deleted" });
      setDeleteTarget(null);
    },
    onError: (err: any) =>
      toast({ title: "Failed to delete review", description: err.message, variant: "destructive" }),
  });

  const openNew = () => {
    setForm(emptyForm);
    setEditing("new");
  };

  const openEdit = (review: Review) => {
    setForm({
      author: review.author,
      quote: review.quote,
      rating: review.rating,
      visible: review.visible,
      displayOrder: review.displayOrder,
    });
    setEditing(review);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    saveMutation.mutate();
  };

  return (
    <AdminLayout>
      <div className="p-8 max-w-4xl">
        <div className="mb-8 flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-serif font-semibold text-primary">Reviews</h1>
            <p className="text-muted-foreground mt-1">
              Patient reviews shown on the home page. Hidden reviews stay saved but are not shown to visitors.
            </p>
          </div>
          <Button onClick={openNew} className="bg-primary text-white gap-2 shrink-0" data-testid="button-add-review">
            <Plus className="w-4 h-4" /> Add Review
          </Button>
        </div>

        <div className="bg-white rounded-xl border border-border divide-y divide-border">
          {isLoading ? (
            <p className="text-muted-foreground text-sm p-6">Loading...</p>
          ) : reviews.length === 0 ? (
            <p className="text-muted-foreground text-sm p-6">No reviews yet. Add your first review.</p>
          ) : (
            reviews.map((r) => (
              <div key={r.id} className={`p-5 flex gap-4 ${r.visible ? "" : "opacity-60"}`} data-testid={`row-review-${r.id}`}>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <span className="font-medium text-foreground" data-testid={`text-review-author-${r.id}`}>{r.author}</span>
                    <span className="flex items-center gap-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`w-3.5 h-3.5 ${i < r.rating ? "text-amber-400 fill-amber-400" : "text-gray-300"}`}
                        />
                      ))}
                    </span>
                    {!r.visible && (
                      <span className="inline-flex items-center gap-1 text-xs bg-gray-100 text-muted-foreground px-2 py-0.5 rounded-full">
                        <EyeOff className="w-3 h-3" /> Hidden
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground line-clamp-2" data-testid={`text-review-quote-${r.id}`}>{r.quote}</p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={r.visible}
                      onCheckedChange={() => toggleMutation.mutate(r)}
                      disabled={toggleMutation.isPending}
                      data-testid={`switch-review-visible-${r.id}`}
                    />
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => openEdit(r)}
                    data-testid={`button-edit-review-${r.id}`}
                  >
                    <Pencil className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-muted-foreground hover:text-destructive"
                    onClick={() => setDeleteTarget(r)}
                    data-testid={`button-delete-review-${r.id}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <Dialog open={editing !== null} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing === "new" ? "Add Review" : "Edit Review"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid gap-2">
              <Label htmlFor="review-author">Patient Name / Initials</Label>
              <Input
                id="review-author"
                value={form.author}
                onChange={(e) => setForm((p) => ({ ...p, author: e.target.value }))}
                placeholder="e.g. Mrs S. K., London"
                required
                data-testid="input-review-author"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="review-quote">Review Text</Label>
              <Textarea
                id="review-quote"
                value={form.quote}
                onChange={(e) => setForm((p) => ({ ...p, quote: e.target.value }))}
                className="min-h-[120px]"
                required
                data-testid="input-review-quote"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label>Star Rating</Label>
                <div className="flex items-center gap-1">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setForm((p) => ({ ...p, rating: i + 1 }))}
                      aria-label={`${i + 1} star${i > 0 ? "s" : ""}`}
                      data-testid={`button-review-rating-${i + 1}`}
                    >
                      <Star
                        className={`w-6 h-6 transition-colors ${i < form.rating ? "text-amber-400 fill-amber-400" : "text-gray-300 hover:text-amber-300"}`}
                      />
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="review-order">Display Order</Label>
                <Input
                  id="review-order"
                  type="number"
                  value={form.displayOrder}
                  onChange={(e) => setForm((p) => ({ ...p, displayOrder: Number(e.target.value) || 0 }))}
                  data-testid="input-review-order"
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
                data-testid="switch-review-form-visible"
              />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <Button type="button" variant="outline" onClick={() => setEditing(null)} data-testid="button-cancel-review">
                Cancel
              </Button>
              <Button type="submit" className="bg-primary text-white" disabled={saveMutation.isPending} data-testid="button-save-review">
                {saveMutation.isPending ? "Saving..." : "Save Review"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this review?</AlertDialogTitle>
            <AlertDialogDescription>
              The review from "{deleteTarget?.author}" will be permanently removed. If you just want to take it off
              the website, hide it instead.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-delete-review">Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
              data-testid="button-confirm-delete-review"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AdminLayout>
  );
}
