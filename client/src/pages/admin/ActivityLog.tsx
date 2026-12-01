import { AdminLayout } from "@/components/admin/AdminLayout";
import { useQuery } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";

type AuditLogRow = {
  id: number;
  username: string;
  action: string;
  entity: string | null;
  entityId: string | null;
  details: string | null;
  createdAt: string;
};

const entityColors: Record<string, string> = {
  auth: "bg-blue-100 text-blue-800",
  treatment: "bg-emerald-100 text-emerald-800",
  settings: "bg-amber-100 text-amber-800",
  user: "bg-purple-100 text-purple-800",
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function AdminActivityLog() {
  const { data: logs = [], isLoading } = useQuery<AuditLogRow[]>({
    queryKey: ["/api/admin/audit-logs"],
  });

  return (
    <AdminLayout>
      <div className="p-8 max-w-5xl">
        <div className="mb-8">
          <h1 className="text-2xl font-serif font-semibold text-primary">Activity Log</h1>
          <p className="text-muted-foreground mt-1">
            A record of who did what in the admin area (most recent first).
          </p>
        </div>

        <div className="bg-white rounded-xl border border-border overflow-hidden">
          {isLoading ? (
            <p className="p-6 text-muted-foreground text-sm">Loading...</p>
          ) : logs.length === 0 ? (
            <p className="p-6 text-muted-foreground text-sm" data-testid="text-no-logs">
              No activity recorded yet.
            </p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-gray-50 text-left text-muted-foreground">
                  <th className="px-4 py-3 font-medium">When</th>
                  <th className="px-4 py-3 font-medium">User</th>
                  <th className="px-4 py-3 font-medium">Action</th>
                  <th className="px-4 py-3 font-medium">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {logs.map((log) => (
                  <tr key={log.id} data-testid={`row-log-${log.id}`}>
                    <td className="px-4 py-3 whitespace-nowrap text-muted-foreground" data-testid={`text-log-time-${log.id}`}>
                      {formatDate(log.createdAt)}
                    </td>
                    <td className="px-4 py-3 font-medium" data-testid={`text-log-user-${log.id}`}>{log.username}</td>
                    <td className="px-4 py-3">
                      <span className="flex items-center gap-2 flex-wrap">
                        <span data-testid={`text-log-action-${log.id}`}>{log.action}</span>
                        {log.entity && (
                          <Badge variant="secondary" className={`${entityColors[log.entity] || ""} border-0 font-normal`}>
                            {log.entity}
                          </Badge>
                        )}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground max-w-md truncate" title={log.details ?? undefined} data-testid={`text-log-details-${log.id}`}>
                      {log.details || (log.entityId ? `#${log.entityId}` : "—")}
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
