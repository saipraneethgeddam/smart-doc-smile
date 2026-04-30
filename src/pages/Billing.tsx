import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { PortalLayout } from "@/components/PortalLayout";
import { Receipt, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { toast } from "sonner";

const statusStyle: Record<string, string> = {
  pending: "bg-[hsl(var(--warning))]/15 text-[hsl(var(--warning))] border-[hsl(var(--warning))]/30",
  paid: "bg-[hsl(var(--success))]/15 text-[hsl(var(--success))] border-[hsl(var(--success))]/30",
  overdue: "bg-destructive/15 text-destructive border-destructive/30",
};

const Billing = () => {
  const { user } = useAuth();
  const [invoices, setInvoices] = useState<any[]>([]);

  const load = async () => {
    if (!user) return;
    const { data } = await supabase.from("invoices").select("*").eq("patient_id", user.id).order("issued_date", { ascending: false });
    setInvoices(data || []);
  };
  useEffect(() => { load(); }, [user]);

  const pay = async (id: string) => {
    const { error } = await supabase.from("invoices").update({ status: "paid" }).eq("id", id);
    if (error) toast.error(error.message);
    else { toast.success("Payment recorded"); load(); }
  };

  const totals = invoices.reduce((acc, i) => {
    if (i.status === "pending" || i.status === "overdue") acc.due += Number(i.amount);
    else acc.paid += Number(i.amount);
    return acc;
  }, { due: 0, paid: 0 });

  return (
    <PortalLayout>
      <div className="max-w-5xl mx-auto animate-fade-in">
        <h2 className="font-display text-4xl font-bold mb-8">Billing & <span className="text-gradient">Invoices</span></h2>

        <div className="grid sm:grid-cols-2 gap-4 mb-8">
          <div className="gradient-card border border-border rounded-2xl p-6">
            <p className="text-sm text-muted-foreground">Outstanding</p>
            <p className="font-display text-4xl font-bold text-[hsl(var(--warning))] mt-1">${totals.due.toFixed(2)}</p>
          </div>
          <div className="gradient-card border border-border rounded-2xl p-6">
            <p className="text-sm text-muted-foreground">Paid this period</p>
            <p className="font-display text-4xl font-bold text-[hsl(var(--success))] mt-1">${totals.paid.toFixed(2)}</p>
          </div>
        </div>

        {invoices.length === 0 ? (
          <div className="gradient-card border border-border rounded-2xl p-16 text-center text-muted-foreground">
            <Receipt className="w-12 h-12 mx-auto mb-4 opacity-40" /> No invoices yet.
          </div>
        ) : (
          <div className="space-y-3">
            {invoices.map(i => (
              <div key={i.id} className="gradient-card border border-border rounded-2xl p-5 flex items-center gap-4 flex-wrap hover:border-primary/30 transition-all">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                  <Receipt className="w-5 h-5 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold">{i.description}</p>
                  <p className="text-xs text-muted-foreground font-mono">{i.invoice_number} · Due {format(new Date(i.due_date), "MMM d, yyyy")}</p>
                </div>
                <div className="text-right">
                  <p className="font-display font-bold text-xl">${Number(i.amount).toFixed(2)}</p>
                  <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold border ${statusStyle[i.status]}`}>{i.status}</span>
                </div>
                {i.status !== "paid" && (
                  <Button onClick={() => pay(i.id)} size="sm" className="gradient-primary text-primary-foreground">
                    <CheckCircle2 className="w-4 h-4 mr-1" /> Pay
                  </Button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </PortalLayout>
  );
};

export default Billing;
