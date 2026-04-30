import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { PortalLayout } from "@/components/PortalLayout";
import { FileText } from "lucide-react";
import { format } from "date-fns";

const Records = () => {
  const { user } = useAuth();
  const [records, setRecords] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;
    supabase.from("medical_records").select("*, doctors(full_name, specialty)").eq("patient_id", user.id).order("visit_date", { ascending: false }).then(({ data }) => setRecords(data || []));
  }, [user]);

  return (
    <PortalLayout>
      <div className="max-w-5xl mx-auto animate-fade-in">
        <h2 className="font-display text-4xl font-bold mb-8">Medical <span className="text-gradient">Records</span></h2>
        {records.length === 0 ? (
          <div className="gradient-card border border-border rounded-2xl p-16 text-center text-muted-foreground">
            <FileText className="w-12 h-12 mx-auto mb-4 opacity-40" />
            <p className="font-semibold mb-1">No records yet</p>
            <p className="text-sm">Your visit history will appear here after appointments.</p>
          </div>
        ) : (
          <div className="relative pl-8 border-l-2 border-border space-y-6">
            {records.map(r => (
              <div key={r.id} className="relative">
                <div className="absolute -left-[42px] w-5 h-5 rounded-full gradient-primary shadow-glow ring-4 ring-background" />
                <div className="gradient-card border border-border rounded-2xl p-6 hover:border-primary/30 transition-all">
                  <div className="flex items-start justify-between mb-3 flex-wrap gap-2">
                    <div>
                      <p className="text-xs text-primary uppercase tracking-wider font-semibold">{r.record_type}</p>
                      <h3 className="font-display text-lg font-semibold mt-1">{r.diagnosis}</h3>
                    </div>
                    <p className="text-sm text-muted-foreground">{format(new Date(r.visit_date), "MMM d, yyyy")}</p>
                  </div>
                  {r.doctors && <p className="text-sm text-muted-foreground mb-2">By {r.doctors.full_name} · {r.doctors.specialty}</p>}
                  {r.notes && <p className="text-sm mt-3 pt-3 border-t border-border">{r.notes}</p>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </PortalLayout>
  );
};

export default Records;
