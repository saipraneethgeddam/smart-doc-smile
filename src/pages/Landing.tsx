import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/Logo";
import { Calendar, FileText, Pill, Receipt, Shield, Sparkles, ArrowRight, CheckCircle2 } from "lucide-react";
import heroImg from "@/assets/hero.jpg";
import { useAuth } from "@/hooks/useAuth";
import { useEffect } from "react";

const features = [
  { icon: Calendar, title: "Smart Appointments", desc: "Book, reschedule and track visits with leading specialists in seconds." },
  { icon: FileText, title: "Medical Records", desc: "Your full visit history, diagnoses and lab results — secure and instant." },
  { icon: Pill, title: "Prescriptions", desc: "Active medications, dosage and refills tracked in one tidy place." },
  { icon: Receipt, title: "Transparent Billing", desc: "View invoices, due dates and payment status without the paperwork." },
];

const Landing = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && user) navigate("/dashboard", { replace: true });
  }, [user, loading, navigate]);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="absolute top-0 left-0 right-0 z-20 px-6 md:px-12 py-6 flex items-center justify-between">
        <Logo />
        <div className="flex gap-3">
          <Link to="/auth"><Button variant="ghost">Sign in</Button></Link>
          <Link to="/auth?mode=signup"><Button variant="default" className="gradient-primary text-primary-foreground hover:opacity-90">Get started</Button></Link>
        </div>
      </header>

      {/* Hero */}
      <section className="relative min-h-screen flex items-center gradient-hero overflow-hidden">
        <div className="absolute inset-0 opacity-40">
          <img src={heroImg} alt="" className="w-full h-full object-cover" width={1536} height={1024} />
          <div className="absolute inset-0 bg-gradient-to-r from-background via-background/80 to-background/30" />
        </div>

        <div className="relative z-10 container mx-auto px-6 md:px-12 py-32 grid lg:grid-cols-2 gap-12 items-center">
          <div className="animate-fade-in">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass text-sm text-primary mb-6">
              <Sparkles className="w-4 h-4" /> Smart Hospital Management
            </div>
            <h1 className="font-display text-5xl md:text-7xl font-bold leading-[1.05] mb-6">
              Healthcare,<br />
              <span className="text-gradient">reimagined.</span>
            </h1>
            <p className="text-lg text-muted-foreground max-w-xl mb-8">
              MediCore is an end-to-end patient portal — book appointments, access records, manage prescriptions and pay invoices in one beautifully simple place.
            </p>
            <div className="flex flex-wrap gap-3 mb-10">
              <Link to="/auth?mode=signup">
                <Button size="lg" className="gradient-primary text-primary-foreground hover:opacity-90 shadow-elegant gap-2">
                  Create your account <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <Link to="/auth"><Button size="lg" variant="outline">I already have an account</Button></Link>
            </div>
            <div className="flex flex-wrap gap-6 text-sm text-muted-foreground">
              <div className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-primary" /> HIPAA-grade security</div>
              <div className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-primary" /> 24/7 access</div>
              <div className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-primary" /> Trusted by clinicians</div>
            </div>
          </div>

          <div className="hidden lg:block animate-scale-in">
            <div className="relative">
              <div className="absolute -inset-8 gradient-primary opacity-20 blur-3xl rounded-full animate-pulse-glow" />
              <div className="relative gradient-card border border-border rounded-3xl p-6 shadow-elegant">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-full gradient-primary flex items-center justify-center"><Shield className="w-5 h-5 text-primary-foreground" /></div>
                  <div>
                    <p className="text-xs text-muted-foreground">Welcome back</p>
                    <p className="font-semibold">Your health, at a glance</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 mb-4">
                  <StatTile label="Next visit" value="Tue, 10:30" tone="primary" />
                  <StatTile label="Active Rx" value="3" tone="accent" />
                  <StatTile label="Records" value="24" />
                  <StatTile label="Balance" value="$120" tone="warn" />
                </div>
                <div className="space-y-2">
                  {["Dr. Sarah Chen — Cardiology", "Dr. Aisha Patel — Pediatrics", "Dr. Marcus Reid — Neurology"].map((d, i) => (
                    <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-secondary/50">
                      <div className="w-8 h-8 rounded-full gradient-primary opacity-80" />
                      <p className="text-sm">{d}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24 px-6 md:px-12 container mx-auto">
        <div className="max-w-2xl mb-16">
          <h2 className="font-display text-4xl md:text-5xl font-bold mb-4">Everything you need, <span className="text-gradient">nothing you don't.</span></h2>
          <p className="text-muted-foreground text-lg">Built for patients who expect more from their healthcare experience.</p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="gradient-card border border-border rounded-2xl p-6 hover:border-primary/40 transition-all hover:shadow-elegant group">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Icon className="w-6 h-6 text-primary" />
              </div>
              <h3 className="font-display font-semibold text-lg mb-2">{title}</h3>
              <p className="text-sm text-muted-foreground">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="border-t border-border py-8 px-6 md:px-12 text-center text-sm text-muted-foreground">
        © {new Date().getFullYear()} MediCore. Built with care.
      </footer>
    </div>
  );
};

const StatTile = ({ label, value, tone }: { label: string; value: string; tone?: "primary" | "accent" | "warn" }) => (
  <div className={`p-4 rounded-xl bg-secondary/50 border border-border ${tone === "primary" ? "border-primary/30" : ""}`}>
    <p className="text-xs text-muted-foreground mb-1">{label}</p>
    <p className={`font-display font-bold text-xl ${tone === "primary" ? "text-primary" : tone === "accent" ? "text-accent" : tone === "warn" ? "text-[hsl(var(--warning))]" : ""}`}>{value}</p>
  </div>
);

export default Landing;
