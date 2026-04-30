import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { PortalLayout } from "@/components/PortalLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { User } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";

const schema = z.object({
  full_name: z.string().trim().max(100),
  phone: z.string().trim().max(30),
  blood_group: z.string().trim().max(5),
  address: z.string().trim().max(500),
  date_of_birth: z.string().max(20),
});

const Profile = () => {
  const { user } = useAuth();
  const [form, setForm] = useState({ full_name: "", phone: "", blood_group: "", address: "", date_of_birth: "" });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    supabase.from("profiles").select("*").eq("id", user.id).maybeSingle().then(({ data }) => {
      if (data) setForm({
        full_name: data.full_name || "",
        phone: data.phone || "",
        blood_group: data.blood_group || "",
        address: data.address || "",
        date_of_birth: data.date_of_birth || "",
      });
    });
  }, [user]);

  const save = async () => {
    if (!user) return;
    const parsed = schema.safeParse(form);
    if (!parsed.success) { toast.error(parsed.error.issues[0].message); return; }
    setSaving(true);
    const payload: any = { ...parsed.data, updated_at: new Date().toISOString() };
    if (!payload.date_of_birth) delete payload.date_of_birth;
    const { error } = await supabase.from("profiles").update(payload).eq("id", user.id);
    setSaving(false);
    if (error) toast.error(error.message);
    else toast.success("Profile updated");
  };

  return (
    <PortalLayout>
      <div className="max-w-3xl mx-auto animate-fade-in">
        <h2 className="font-display text-4xl font-bold mb-8">My <span className="text-gradient">Profile</span></h2>

        <div className="gradient-card border border-border rounded-2xl p-8">
          <div className="flex items-center gap-4 mb-8 pb-8 border-b border-border">
            <div className="w-20 h-20 rounded-2xl gradient-primary flex items-center justify-center shadow-glow">
              <User className="w-9 h-9 text-primary-foreground" />
            </div>
            <div>
              <p className="font-display font-semibold text-xl">{form.full_name || "Patient"}</p>
              <p className="text-sm text-muted-foreground">{user?.email}</p>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <Label>Full name</Label>
              <Input value={form.full_name} onChange={e => setForm({ ...form, full_name: e.target.value })} maxLength={100} />
            </div>
            <div>
              <Label>Phone</Label>
              <Input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} maxLength={30} />
            </div>
            <div>
              <Label>Date of birth</Label>
              <Input type="date" value={form.date_of_birth} onChange={e => setForm({ ...form, date_of_birth: e.target.value })} />
            </div>
            <div>
              <Label>Blood group</Label>
              <Input value={form.blood_group} onChange={e => setForm({ ...form, blood_group: e.target.value })} placeholder="e.g. O+" maxLength={5} />
            </div>
            <div className="md:col-span-2">
              <Label>Address</Label>
              <Textarea value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} maxLength={500} />
            </div>
          </div>

          <Button onClick={save} disabled={saving} className="mt-6 gradient-primary text-primary-foreground hover:opacity-90">
            {saving ? "Saving..." : "Save changes"}
          </Button>
        </div>
      </div>
    </PortalLayout>
  );
};

export default Profile;
