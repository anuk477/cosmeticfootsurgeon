import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import {
  LayoutDashboard, FileText, Settings, LogOut, Mail, ChevronRight, Users, History, Files, Star, Video,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useQueryClient, useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useLocation as useLocate } from "wouter";

const navItems = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/treatments", label: "Treatments", icon: FileText },
  { href: "/admin/pages", label: "Pages", icon: Files },
  { href: "/admin/reviews", label: "Reviews", icon: Star },
  { href: "/admin/videos", label: "Videos", icon: Video },
  { href: "/admin/settings", label: "Settings & SEO", icon: Settings },
  { href: "/admin/enquiries", label: "Enquiries", icon: Mail },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/activity", label: "Activity Log", icon: History },
];

export function AdminLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const [, navigate] = useLocate();
  const queryClient = useQueryClient();

  const logout = useMutation({
    mutationFn: () => apiRequest("POST", "/api/admin/logout"),
    onSuccess: () => {
      queryClient.clear();
      navigate("/admin/login");
    },
  });

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <aside className="w-64 bg-white border-r border-border flex flex-col shrink-0 shadow-sm">
        <div className="p-6 border-b border-border">
          <p className="font-serif text-lg font-semibold text-primary leading-tight">Cosmetic Foot Surgery</p>
          <p className="text-xs text-muted-foreground mt-0.5">Content Management</p>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {navItems.map((item) => {
            const active = item.exact ? location === item.href : location.startsWith(item.href);
            return (
              <Link key={item.href} href={item.href}>
                <div className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium cursor-pointer transition-colors",
                  active
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                )}>
                  <item.icon className="w-4 h-4 shrink-0" />
                  {item.label}
                </div>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-border space-y-2">
          <Link href="/" target="_blank">
            <div className="flex items-center gap-2 text-xs text-muted-foreground hover:text-primary cursor-pointer transition-colors px-3 py-1">
              View Website <ChevronRight className="w-3 h-3" />
            </div>
          </Link>
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start text-muted-foreground hover:text-destructive"
            onClick={() => logout.mutate()}
          >
            <LogOut className="w-4 h-4 mr-2" />
            Log Out
          </Button>
        </div>
      </aside>

      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  );
}
