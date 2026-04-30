import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { PortalLayout } from "@/components/PortalLayout";
import { Calendar, Clock, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { toast } from "sonner";

const statusStyle: Record<string, string> = {
  scheduled: "bg-primary/15 text-primary border-primary/30",
  completed: "bg-[hsl(var(--success))]/15 text-[hsl(var(--success))] border-[hsl(var(--success))]/30",
  cancelled: "bg-destructive/15 text-destructive border-destructive/30",
};

const Appointments = () => {
  const { user } = useAuth();
  const [appts, setAppts] = useState<any[]>([]);

  const load = async () => {
    if (!user) return;
    const { data } = await supabase.from("appointments").select("*, doctors(full_name, specialty, department)").eq("patient_id", user.id).order("appointment_date", { ascending: false });
    setAppts(data || []);
  };
  useEffect(() => { load(); }, [user]);

  const cancel = async (id: string) => {
    const { error } = await supabase.from("appointments").update({ status: "cancelled" }).eq("id", id);
    if (error) toast.error(error.message);
    else { toast.success("Appointment cancelled"); load(); }
  };

  const today = new Date().toISOString().split("T")[0];
  const upcoming = appts.filter(a => a.status === "scheduled" && a.appointment_date >= today);
  const past = appts.filter(a => !(a.status === "scheduled" && a.appointment_date >= today));

  return (
    <PortalLayout>
      <div className="max-w-5xl mx-auto animate-fade-in">
        <h2 className="font-display text-4xl font-bold mb-8">My <span className="text-gradient">Appointments</span></h2>

        <Section title="Upcoming" items={upcoming} onCancel={cancel} canCancel />
        <Section title="History" items={past} onCancel={cancel} />
      </div>
    </PortalLayout>
  );
};

const Section = ({ title, items, onCancel, canCancel }: any) => (
  <section className="mb-10">
    <h3 className="font-display text-xl font-semibold mb-4 text-muted-foreground">{title}</h3>
    {items.length === 0 ? (
      <div className="gradient-card border border-border rounded-2xl p-12 text-center text-muted-foreground">
        <Calendar className="w-10 h-10 mx-auto mb-3 opacity-40" /> No {title.toLowerCase()} appointments.
      </div>
    ) : (
      <div className="space-y-3">
        {items.map((a: any) => (
          <div key={a.id} className="gradient-card border border-border rounded-2xl p-5 flex items-center gap-4 hover:border-primary/30 transition-all">
            <div className="w-14 h-14 rounded-xl gradient-primary flex flex-col items-center justify-center shrink-0">
              <p className="text-xs text-primary-foreground/80 font-semibold">{format(new Date(a.appointment_date), "MMM").toUpperCase()}</p>
              <p className="text-xl font-bold text-primary-foreground leading-none">{format(new Date(a.appointment_date), "d")}</p>
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold truncate">{a.doctors?.full_name}</p>
              <p className="text-sm text-muted-foreground truncate">{a.doctors?.specialty} · {a.reason || "Consultation"}</p>
              <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1"><Clock className="w-3 h-3" /> {a.appointment_time?.slice(0, 5)}</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${statusStyle[a.status]}`}>{a.status}</span>
              {canCancel && a.status === "scheduled" && (
                <Button variant="ghost" size="icon" onClick={() => onCancel(a.id)}><X className="w-4 h-4" /></Button>
              )}
            </div>
          </div>
        ))}
      </div>
    )}
  </section>
);

export default Appointments;
