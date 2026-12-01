import { AdminLayout } from "@/components/admin/AdminLayout";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { FileText, Mail, Settings, ArrowRight } from "lucide-react";

export default function AdminDashboard() {
  const { data: treatments = [] } = useQuery<any[]>({ queryKey: ["/api/admin/treatments"] });
  const { data: enquiries = [] } = useQuery<any[]>({ queryKey: ["/api/admin/enquiries"] });

  const cards = [
    {
      title: "Treatments",
      value: treatments.length,
      description: "Procedure pages",
      href: "/admin/treatments",
      icon: FileText,
      color: "text-teal-600 bg-teal-50",
    },
    {
      title: "Enquiries",
      value: enquiries.length,
      description: "Total form submissions",
      href: "/admin/enquiries",
      icon: Mail,
      color: "text-blue-600 bg-blue-50",
    },
    {
      title: "Settings",
      value: "Edit",
      description: "Site content & SEO",
      href: "/admin/settings",
      icon: Settings,
      color: "text-purple-600 bg-purple-50",
    },
  ];

  return (
    <AdminLayout>
      <div className="p-8">
        <div className="mb-8">
          <h1 className="text-2xl font-serif font-semibold text-primary">Dashboard</h1>
          <p className="text-muted-foreground mt-1">Welcome to your content management system.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          {cards.map((card) => (
            <Link key={card.href} href={card.href}>
              <div className="bg-white rounded-xl border border-border p-6 hover:shadow-md transition-shadow cursor-pointer group">
                <div className="flex items-center justify-between mb-4">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${card.color}`}>
                    <card.icon className="w-5 h-5" />
                  </div>
                  <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                </div>
                <p className="text-2xl font-bold text-foreground">{card.value}</p>
                <p className="text-sm font-medium text-foreground">{card.title}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{card.description}</p>
              </div>
            </Link>
          ))}
        </div>

        <div className="bg-white rounded-xl border border-border p-6">
          <h2 className="font-semibold text-foreground mb-4">Recent Enquiries</h2>
          {enquiries.length === 0 ? (
            <p className="text-sm text-muted-foreground">No enquiries yet.</p>
          ) : (
            <div className="space-y-3">
              {enquiries.slice(0, 5).map((e: any) => (
                <div key={e.id} className="flex items-start justify-between py-2 border-b border-border/50 last:border-0">
                  <div>
                    <p className="text-sm font-medium">{e.name}</p>
                    <p className="text-xs text-muted-foreground">{e.email} · {e.phone}</p>
                  </div>
                  <span className="text-xs text-muted-foreground whitespace-nowrap ml-4">
                    {new Date(e.createdAt).toLocaleDateString("en-GB")}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
