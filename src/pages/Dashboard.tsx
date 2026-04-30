import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { PortalLayout } from "@/components/PortalLayout";
import { Calendar, FileText, Pill, Receipt, ArrowRight, TrendingUp, Heart, Activity } from "lucide-react";
import { Link } from "react-router-dom";
import { format } from "date-fns";

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({ appts: 0, records: 0, rx: 0, balance: 0 });
  const [name, setName] = useState("");
  const [upcoming, setUpcoming] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const [profile, appts, records, rx, invoices] = await Promise.all([
        supabase.from("profiles").select("full_name").eq("id", user.id).maybeSingle(),
        supabase.from("appointments").select("*, doctors(full_name, specialty)").eq("patient_id", user.id).eq("status", "scheduled").gte("appointment_date", new Date().toISOString().split("T")[0]).order("appointment_date").limit(3),
        supabase.from("medical_records").select("id", { count: "exact", head: true }).eq("patient_id", user.id),
        supabase.from("prescriptions").select("id", { count: "exact", head: true }).eq("patient_id", user.id).eq("active", true),
        supabase.from("invoices").select("amount").eq("patient_id", user.id).eq("status", "pending"),
      ]);
      setName(profile.data?.full_name || user.email?.split("@")[0] || "there");
      setUpcoming(appts.data || []);
      setStats({
        appts: appts.data?.length || 0,
        records: records.count || 0,
        rx: rx.count || 0,
        balance: invoices.data?.reduce((s, i) => s + Number(i.amount), 0) || 0,
      });
    })();
  }, [user]);

  return (
    <PortalLayout>
      <div className="max-w-7xl mx-auto space-y-8 animate-fade-in">
        <div>
          <p className="text-muted-foreground">Welcome back,</p>
          <h2 className="font-display text-4xl font-bold">{name} <span className="text-gradient">👋</span></h2>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard icon={Calendar} label="Upcoming" value={stats.appts.toString()} hint="appointments" tone="primary" />
          <StatCard icon={FileText} label="Records" value={stats.records.toString()} hint="total visits" />
          <StatCard icon={Pill} label="Active Rx" value={stats.rx.toString()} hint="medications" tone="accent" />
          <StatCard icon={Receipt} label="Balance" value={`$${stats.balance.toFixed(0)}`} hint="due" tone={stats.balance > 0 ? "warn" : undefined} />
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 gradient-card border border-border rounded-2xl p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-display text-xl font-semibold">Upcoming Appointments</h3>
              <Link to="/appointments" className="text-sm text-primary hover:underline flex items-center gap-1">View all <ArrowRight className="w-3 h-3" /></Link>
            </div>
            {upcoming.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <Calendar className="w-10 h-10 mx-auto mb-3 opacity-40" />
                <p>No upcoming appointments</p>
                <Link to="/doctors" className="text-primary text-sm hover:underline mt-2 inline-block">Book one now</Link>
              </div>
            ) : (
              <div className="space-y-3">
                {upcoming.map(a => (
                  <div key={a.id} className="flex items-center gap-4 p-4 rounded-xl bg-secondary/40 border border-border hover:border-primary/40 transition-all">
                    <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center shrink-0">
                      <Calendar className="w-5 h-5 text-primary-foreground" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold truncate">{a.doctors?.full_name}</p>
                      <p className="text-sm text-muted-foreground truncate">{a.doctors?.specialty} · {a.reason || "Consultation"}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-sm font-semibold">{format(new Date(a.appointment_date), "MMM d")}</p>
                      <p className="text-xs text-muted-foreground">{a.appointment_time?.slice(0, 5)}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="gradient-card border border-border rounded-2xl p-6">
            <h3 className="font-display text-xl font-semibold mb-6">Health Pulse</h3>
            <div className="space-y-4">
              <PulseRow icon={Heart} label="Heart Rate" value="72 bpm" tone="primary" />
              <PulseRow icon={Activity} label="Blood Pressure" value="120/80" tone="accent" />
              <PulseRow icon={TrendingUp} label="Last Check-up" value="2 weeks ago" />
            </div>
            <Link to="/records" className="mt-6 block text-center text-sm text-primary hover:underline">View full history</Link>
          </div>
        </div>
      </div>
    </PortalLayout>
  );
};

const StatCard = ({ icon: Icon, label, value, hint, tone }: any) => (
  <div className="gradient-card border border-border rounded-2xl p-5 hover:border-primary/30 transition-all">
    <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${tone === "primary" ? "bg-primary/15 text-primary" : tone === "accent" ? "bg-accent/15 text-accent" : tone === "warn" ? "bg-[hsl(var(--warning))]/15 text-[hsl(var(--warning))]" : "bg-secondary text-muted-foreground"}`}>
      <Icon className="w-5 h-5" />
    </div>
    <p className="text-xs text-muted-foreground uppercase tracking-wider">{label}</p>
    <p className="font-display text-2xl font-bold mt-1">{value}</p>
    <p className="text-xs text-muted-foreground">{hint}</p>
  </div>
);

const PulseRow = ({ icon: Icon, label, value, tone }: any) => (
  <div className="flex items-center gap-3 p-3 rounded-xl bg-secondary/40">
    <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${tone === "primary" ? "bg-primary/15 text-primary" : tone === "accent" ? "bg-accent/15 text-accent" : "bg-secondary text-muted-foreground"}`}>
      <Icon className="w-4 h-4" />
    </div>
    <div className="flex-1">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="font-semibold">{value}</p>
    </div>
  </div>
);

export default Dashboard;
