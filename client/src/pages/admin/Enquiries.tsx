import { AdminLayout } from "@/components/admin/AdminLayout";
import { useQuery } from "@tanstack/react-query";
import { Mail, Phone, User, Calendar } from "lucide-react";

export default function AdminEnquiries() {
  const { data: enquiries = [], isLoading } = useQuery<any[]>({ queryKey: ["/api/admin/enquiries"] });

  return (
    <AdminLayout>
      <div className="p-8">
        <div className="mb-8">
          <h1 className="text-2xl font-serif font-semibold text-primary">Enquiries</h1>
          <p className="text-muted-foreground mt-1">{enquiries.length} form submission{enquiries.length !== 1 ? "s" : ""} received.</p>
        </div>

        {isLoading ? (
          <div className="text-muted-foreground">Loading...</div>
        ) : enquiries.length === 0 ? (
          <div className="bg-white rounded-xl border border-border p-12 text-center text-muted-foreground">
            <Mail className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <p>No enquiries yet.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {enquiries.map((e: any) => (
              <div key={e.id} className="bg-white rounded-xl border border-border p-6">
                <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0">
                      <User className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="font-semibold text-foreground">{e.name}</p>
                      <div className="flex flex-wrap items-center gap-3 mt-0.5">
                        <span className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Mail className="w-3 h-3" />
                          <a href={`mailto:${e.email}`} className="hover:text-primary">{e.email}</a>
                        </span>
                        <span className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Phone className="w-3 h-3" />
                          <a href={`tel:${e.phone}`} className="hover:text-primary">{e.phone}</a>
                        </span>
                      </div>
                    </div>
                  </div>
                  <span className="flex items-center gap-1.5 text-xs text-muted-foreground whitespace-nowrap">
                    <Calendar className="w-3 h-3" />
                    {new Date(e.createdAt).toLocaleDateString("en-GB", {
                      day: "numeric", month: "long", year: "numeric",
                      hour: "2-digit", minute: "2-digit",
                    })}
                  </span>
                </div>
                <div className="mb-4 text-sm text-muted-foreground space-y-1">
                  {e.photoConsent && <p>Patient consented to send photos for examination.</p>}
                  {e.inPersonPreference && <p>Patient prefers an in-person consultation.</p>}
                  {e.photoCount > 0 && <div className="flex flex-wrap gap-3 pt-2">{Array.from({ length: e.photoCount }, (_, i) => <a key={i} href={`/api/admin/enquiries/${e.id}/photos/${i}`} target="_blank" rel="noopener noreferrer" className="text-primary underline">View photo {i + 1}</a>)}</div>}
                </div>
                <div className="bg-muted/30 rounded-lg p-4 text-sm text-foreground whitespace-pre-wrap">
                  {e.message}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
