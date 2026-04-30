import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { PortalLayout } from "@/components/PortalLayout";
import { Star, Stethoscope, Calendar, Award } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

const Doctors = () => {
  const { user } = useAuth();
  const [doctors, setDoctors] = useState<any[]>([]);
  const [selected, setSelected] = useState<any>(null);
  const [form, setForm] = useState({ date: "", time: "", reason: "" });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    supabase.from("doctors").select("*").order("rating", { ascending: false }).then(({ data }) => setDoctors(data || []));
  }, []);

  const book = async () => {
    if (!user || !selected) return;
    if (!form.date || !form.time) { toast.error("Pick a date and time"); return; }
    setSubmitting(true);
    const { error } = await supabase.from("appointments").insert({
      patient_id: user.id,
      doctor_id: selected.id,
      appointment_date: form.date,
      appointment_time: form.time,
      reason: form.reason.slice(0, 500),
    });
    setSubmitting(false);
    if (error) { toast.error(error.message); return; }
    toast.success(`Appointment booked with ${selected.full_name}`);
    setSelected(null);
    setForm({ date: "", time: "", reason: "" });
  };

  return (
    <PortalLayout>
      <div className="max-w-7xl mx-auto animate-fade-in">
        <div className="mb-8">
          <h2 className="font-display text-4xl font-bold mb-2">Find your <span className="text-gradient">specialist</span></h2>
          <p className="text-muted-foreground">Browse our team of expert physicians and book a visit.</p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {doctors.map(d => (
            <div key={d.id} className="gradient-card border border-border rounded-2xl p-6 hover:border-primary/40 hover:shadow-elegant transition-all group">
              <div className="flex items-start gap-4 mb-4">
                <div className="w-16 h-16 rounded-2xl gradient-primary flex items-center justify-center shrink-0 shadow-glow">
                  <Stethoscope className="w-7 h-7 text-primary-foreground" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-display font-semibold text-lg truncate">{d.full_name}</h3>
                  <p className="text-sm text-primary">{d.specialty}</p>
                  <p className="text-xs text-muted-foreground">{d.department}</p>
                </div>
              </div>
              <p className="text-sm text-muted-foreground mb-4 line-clamp-2">{d.bio}</p>
              <div className="flex items-center justify-between text-sm mb-4 pt-4 border-t border-border">
                <span className="flex items-center gap-1"><Star className="w-4 h-4 fill-primary text-primary" /> {d.rating}</span>
                <span className="flex items-center gap-1 text-muted-foreground"><Award className="w-4 h-4" /> {d.years_experience}y</span>
                <span className="font-semibold">${Number(d.consultation_fee).toFixed(0)}</span>
              </div>
              <Button onClick={() => setSelected(d)} className="w-full gradient-primary text-primary-foreground hover:opacity-90">
                <Calendar className="w-4 h-4 mr-2" /> Book Appointment
              </Button>
            </div>
          ))}
        </div>

        <Dialog open={!!selected} onOpenChange={() => setSelected(null)}>
          <DialogContent>
            <DialogHeader><DialogTitle>Book with {selected?.full_name}</DialogTitle></DialogHeader>
            <div className="space-y-4 pt-2">
              <div>
                <Label>Date</Label>
                <Input type="date" min={new Date().toISOString().split("T")[0]} value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} />
              </div>
              <div>
                <Label>Time</Label>
                <Input type="time" value={form.time} onChange={e => setForm({ ...form, time: e.target.value })} />
              </div>
              <div>
                <Label>Reason for visit</Label>
                <Textarea maxLength={500} value={form.reason} onChange={e => setForm({ ...form, reason: e.target.value })} placeholder="Brief description..." />
              </div>
              <Button onClick={book} disabled={submitting} className="w-full gradient-primary text-primary-foreground">
                {submitting ? "Booking..." : "Confirm Appointment"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </PortalLayout>
  );
};

export default Doctors;
