import { AdminLayout } from "@/components/admin/AdminLayout";
import { Button } from "@/components/ui/button";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { pathSegment } from "@/lib/url";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel,
  AlertDialogContent, AlertDialogDescription, AlertDialogFooter,
  AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export default function AdminTreatments() {
  const { data: treatments = [], isLoading } = useQuery<any[]>({ queryKey: ["/api/admin/treatments"] });
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/admin/treatments/${pathSegment(id)}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/treatments"] });
      queryClient.invalidateQueries({ queryKey: ["/api/treatments"] });
      toast({ title: "Treatment deleted" });
    },
    onError: () => toast({ title: "Failed to delete", variant: "destructive" }),
  });

  return (
    <AdminLayout>
      <div className="p-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-serif font-semibold text-primary">Treatments</h1>
            <p className="text-muted-foreground mt-1">Manage all treatment/procedure pages.</p>
          </div>
          <Link href="/admin/treatments/new">
            <Button className="bg-primary text-white hover:bg-primary/90">
              <Plus className="w-4 h-4 mr-2" /> Add Treatment
            </Button>
          </Link>
        </div>

        <div className="bg-white rounded-xl border border-border overflow-hidden">
          {isLoading ? (
            <div className="p-8 text-center text-muted-foreground">Loading...</div>
          ) : treatments.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground">No treatments found.</div>
          ) : (
            <table className="w-full">
              <thead className="bg-muted/30 border-b border-border">
                <tr>
                  <th className="text-left px-6 py-3 text-xs font-semibold uppercase text-muted-foreground">Title</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold uppercase text-muted-foreground hidden md:table-cell">URL Slug</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold uppercase text-muted-foreground hidden lg:table-cell">Last Updated</th>
                  <th className="px-6 py-3 w-24"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {treatments.map((t: any) => (
                  <tr key={t.id} className="hover:bg-muted/20 transition-colors">
                    <td className="px-6 py-4">
                      <p className="font-medium text-sm">{t.title}</p>
                      <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5">{t.shortDescription}</p>
                    </td>
                    <td className="px-6 py-4 hidden md:table-cell">
                      <code className="text-xs bg-muted px-2 py-0.5 rounded">{t.id}</code>
                    </td>
                    <td className="px-6 py-4 text-sm text-muted-foreground hidden lg:table-cell">
                      {new Date(t.updatedAt).toLocaleDateString("en-GB")}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 justify-end">
                        <Link href={`/admin/treatments/${pathSegment(t.id)}`}>
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                            <Pencil className="w-3.5 h-3.5" />
                          </Button>
                        </Link>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="sm" className="h-8 w-8 p-0 hover:text-destructive">
                              <Trash2 className="w-3.5 h-3.5" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Delete Treatment</AlertDialogTitle>
                              <AlertDialogDescription>
                                Are you sure you want to delete "{t.title}"? This cannot be undone.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => deleteMutation.mutate(t.id)}
                                className="bg-destructive text-destructive-foreground"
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
