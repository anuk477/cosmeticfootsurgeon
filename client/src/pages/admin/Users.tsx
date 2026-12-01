import { useState } from "react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { UserPlus, Trash2 } from "lucide-react";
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

type AdminUserRow = { id: number; username: string };

export default function AdminUsers() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: users = [], isLoading } = useQuery<AdminUserRow[]>({
    queryKey: ["/api/admin/users"],
  });
  const { data: me } = useQuery<{ id: number; username: string }>({
    queryKey: ["/api/admin/me"],
  });

  const [form, setForm] = useState({ username: "", password: "", confirm: "" });
  const [deleteTarget, setDeleteTarget] = useState<AdminUserRow | null>(null);

  const createMutation = useMutation({
    mutationFn: () =>
      apiRequest("POST", "/api/admin/users", { username: form.username, password: form.password }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      toast({ title: "User created" });
      setForm({ username: "", password: "", confirm: "" });
    },
    onError: (err: any) =>
      toast({ title: "Failed to create user", description: err.message, variant: "destructive" }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => apiRequest("DELETE", `/api/admin/users/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      toast({ title: "User deleted" });
      setDeleteTarget(null);
    },
    onError: (err: any) =>
      toast({ title: "Failed to delete user", description: err.message, variant: "destructive" }),
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (form.password !== form.confirm) {
      toast({ title: "Passwords do not match", variant: "destructive" });
      return;
    }
    createMutation.mutate();
  };

  return (
    <AdminLayout>
      <div className="p-8 max-w-3xl">
        <div className="mb-8">
          <h1 className="text-2xl font-serif font-semibold text-primary">Admin Users</h1>
          <p className="text-muted-foreground mt-1">
            Manage who can log in to the admin area. Every action is recorded in the activity log.
          </p>
        </div>

        <div className="bg-white rounded-xl border border-border p-6 mb-8">
          <h2 className="font-semibold text-foreground mb-4">Current Users</h2>
          {isLoading ? (
            <p className="text-muted-foreground text-sm">Loading...</p>
          ) : (
            <ul className="divide-y divide-border">
              {users.map((u) => (
                <li key={u.id} className="flex items-center justify-between py-3" data-testid={`row-user-${u.id}`}>
                  <div>
                    <span className="font-medium text-foreground" data-testid={`text-username-${u.id}`}>{u.username}</span>
                    {me?.id === u.id && (
                      <span className="ml-2 text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full">You</span>
                    )}
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-muted-foreground hover:text-destructive"
                    disabled={me?.id === u.id || users.length <= 1}
                    onClick={() => setDeleteTarget(u)}
                    data-testid={`button-delete-user-${u.id}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="bg-white rounded-xl border border-border p-6">
          <h2 className="font-semibold text-foreground mb-6">Add New User</h2>
          <form onSubmit={handleCreate} className="space-y-4 max-w-sm">
            <div className="grid gap-2">
              <Label htmlFor="new-username">Username</Label>
              <Input
                id="new-username"
                value={form.username}
                onChange={(e) => setForm((p) => ({ ...p, username: e.target.value }))}
                required
                minLength={3}
                data-testid="input-new-username"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="new-password">Password</Label>
              <Input
                id="new-password"
                type="password"
                value={form.password}
                onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
                required
                minLength={8}
                data-testid="input-new-password"
              />
              <p className="text-xs text-muted-foreground">At least 8 characters.</p>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="confirm-password">Confirm Password</Label>
              <Input
                id="confirm-password"
                type="password"
                value={form.confirm}
                onChange={(e) => setForm((p) => ({ ...p, confirm: e.target.value }))}
                required
                data-testid="input-confirm-password"
              />
            </div>
            <Button type="submit" className="bg-primary text-white gap-2" disabled={createMutation.isPending} data-testid="button-create-user">
              <UserPlus className="w-4 h-4" />
              {createMutation.isPending ? "Creating..." : "Create User"}
            </Button>
          </form>
        </div>
      </div>

      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete user "{deleteTarget?.username}"?</AlertDialogTitle>
            <AlertDialogDescription>
              They will no longer be able to log in to the admin area. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-delete">Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
              data-testid="button-confirm-delete"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AdminLayout>
  );
}
