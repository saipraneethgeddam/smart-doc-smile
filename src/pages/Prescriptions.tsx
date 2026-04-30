import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { PortalLayout } from "@/components/PortalLayout";
import { Pill } from "lucide-react";
import { format } from "date-fns";

const Prescriptions = () => {
  const { user } = useAuth();
  const [items, setItems] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;
    supabase.from("prescriptions").select("*, doctors(full_name)").eq("patient_id", user.id).order("prescribed_date", { ascending: false }).then(({ data }) => setItems(data || []));
  }, [user]);

  const active = items.filter(i => i.active);
  const inactive = items.filter(i => !i.active);

  return (
    <PortalLayout>
      <div className="max-w-5xl mx-auto animate-fade-in">
        <h2 className="font-display text-4xl font-bold mb-8">My <span className="text-gradient">Prescriptions</span></h2>

        <Group title="Active" items={active} active />
        <Group title="Past" items={inactive} />
      </div>
    </PortalLayout>
  );
};

const Group = ({ title, items, active }: any) => (
  <section className="mb-10">
    <h3 className="font-display text-xl font-semibold mb-4 text-muted-foreground">{title}</h3>
    {items.length === 0 ? (
      <div className="gradient-card border border-border rounded-2xl p-12 text-center text-muted-foreground">
        <Pill className="w-10 h-10 mx-auto mb-3 opacity-40" /> No {title.toLowerCase()} prescriptions.
      </div>
    ) : (
      <div className="grid md:grid-cols-2 gap-4">
        {items.map((p: any) => (
          <div key={p.id} className="gradient-card border border-border rounded-2xl p-5 hover:border-primary/30 transition-all">
            <div className="flex items-start gap-4">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${active ? "gradient-primary shadow-glow" : "bg-secondary"}`}>
                <Pill className={`w-5 h-5 ${active ? "text-primary-foreground" : "text-muted-foreground"}`} />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="font-display font-semibold text-lg">{p.medication_name}</h4>
                <p className="text-sm text-primary">{p.dosage} · {p.frequency}</p>
                {p.duration && <p className="text-sm text-muted-foreground">For {p.duration}</p>}
                {p.instructions && <p className="text-sm mt-2 pt-2 border-t border-border text-muted-foreground">{p.instructions}</p>}
                <div className="flex justify-between items-center mt-3 text-xs text-muted-foreground">
                  <span>{p.doctors?.full_name}</span>
                  <span>{format(new Date(p.prescribed_date), "MMM d, yyyy")}</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    )}
  </section>
);

export default Prescriptions;
