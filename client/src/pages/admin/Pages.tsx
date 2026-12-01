import { AdminLayout } from "@/components/admin/AdminLayout";
import { Button } from "@/components/ui/button";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import { Plus, Pencil, Trash2, Eye, EyeOff } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel,
  AlertDialogContent, AlertDialogDescription, AlertDialogFooter,
  AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export default function AdminPages() {
  const { data: pages = [], isLoading } = useQuery<any[]>({ queryKey: ["/api/admin/pages"] });
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/admin/pages/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/pages"] });
      queryClient.invalidateQueries({ queryKey: ["/api/pages"] });
      toast({ title: "Page deleted" });
    },
    onError: () => toast({ title: "Failed to delete", variant: "destructive" }),
  });

  return (
    <AdminLayout>
      <div className="p-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-serif font-semibold text-primary">Pages</h1>
            <p className="text-muted-foreground mt-1">Create and manage custom pages on your website.</p>
          </div>
          <Link href="/admin/pages/new">
            <Button className="bg-primary text-white hover:bg-primary/90" data-testid="button-add-page">
              <Plus className="w-4 h-4 mr-2" /> Add Page
            </Button>
          </Link>
        </div>

        <div className="bg-white rounded-xl border border-border overflow-hidden">
          {isLoading ? (
            <div className="p-8 text-center text-muted-foreground">Loading...</div>
          ) : pages.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground">
              No custom pages yet. Click "Add Page" to create your first one.
            </div>
          ) : (
            <table className="w-full">
              <thead className="bg-muted/30 border-b border-border">
                <tr>
                  <th className="text-left px-6 py-3 text-xs font-semibold uppercase text-muted-foreground">Title</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold uppercase text-muted-foreground hidden md:table-cell">URL</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold uppercase text-muted-foreground hidden sm:table-cell">In Menu</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold uppercase text-muted-foreground hidden lg:table-cell">Last Updated</th>
                  <th className="px-6 py-3 w-24"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {pages.map((p: any) => (
                  <tr key={p.id} className="hover:bg-muted/20 transition-colors" data-testid={`row-page-${p.id}`}>
                    <td className="px-6 py-4">
                      <p className="font-medium text-sm" data-testid={`text-page-title-${p.id}`}>{p.title}</p>
                    </td>
                    <td className="px-6 py-4 hidden md:table-cell">
                      <code className="text-xs bg-muted px-2 py-0.5 rounded">/{p.id}</code>
                    </td>
                    <td className="px-6 py-4 hidden sm:table-cell">
                      {p.showInNav ? (
                        <span className="inline-flex items-center gap-1 text-xs text-primary" data-testid={`status-nav-${p.id}`}>
                          <Eye className="w-3.5 h-3.5" /> Shown
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs text-muted-foreground" data-testid={`status-nav-${p.id}`}>
                          <EyeOff className="w-3.5 h-3.5" /> Hidden
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm text-muted-foreground hidden lg:table-cell">
                      {new Date(p.updatedAt).toLocaleDateString("en-GB")}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 justify-end">
                        <Link href={`/admin/pages/${p.id}`}>
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0" data-testid={`button-edit-page-${p.id}`}>
                            <Pencil className="w-3.5 h-3.5" />
                          </Button>
                        </Link>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="sm" className="h-8 w-8 p-0 hover:text-destructive" data-testid={`button-delete-page-${p.id}`}>
                              <Trash2 className="w-3.5 h-3.5" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Delete Page</AlertDialogTitle>
                              <AlertDialogDescription>
                                Are you sure you want to delete "{p.title}"? This cannot be undone.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => deleteMutation.mutate(p.id)}
                                className="bg-destructive text-destructive-foreground"
                                data-testid={`button-confirm-delete-${p.id}`}
                              >
                                Delete
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
