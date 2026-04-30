import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { LayoutDashboard, Calendar, FileText, Pill, Receipt, Stethoscope, User, LogOut } from "lucide-react";
import { Logo } from "./Logo";
import { Button } from "./ui/button";
import { ChatAssistant } from "./ChatAssistant";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { ReactNode } from "react";

const nav = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/doctors", label: "Doctors", icon: Stethoscope },
  { to: "/appointments", label: "Appointments", icon: Calendar },
  { to: "/records", label: "Records", icon: FileText },
  { to: "/prescriptions", label: "Prescriptions", icon: Pill },
  { to: "/billing", label: "Billing", icon: Receipt },
  { to: "/profile", label: "Profile", icon: User },
];

export const PortalLayout = ({ children }: { children: ReactNode }) => {
  const location = useLocation();
  const navigate = useNavigate();

  const signOut = async () => {
    await supabase.auth.signOut();
    toast.success("Signed out");
    navigate("/auth");
  };

  const current = nav.find(n => location.pathname.startsWith(n.to));

  return (
    <div className="min-h-screen flex w-full bg-background">
      {/* Sidebar */}
      <aside className="w-64 border-r border-border bg-sidebar hidden md:flex flex-col">
        <div className="p-6 border-b border-sidebar-border">
          <Logo />
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {nav.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  isActive
                    ? "bg-primary/10 text-primary shadow-glow"
                    : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-foreground"
                }`
              }
            >
              <Icon className="w-4 h-4" />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="p-4 border-t border-sidebar-border">
          <Button variant="ghost" onClick={signOut} className="w-full justify-start gap-3 text-muted-foreground hover:text-destructive">
            <LogOut className="w-4 h-4" /> Sign out
          </Button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 border-b border-border glass flex items-center justify-between px-6 sticky top-0 z-30">
          <div className="md:hidden"><Logo /></div>
          <h1 className="hidden md:block font-display text-xl font-semibold">{current?.label ?? "Portal"}</h1>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={signOut} className="md:hidden">
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </header>
        <main className="flex-1 p-6 md:p-8 overflow-x-hidden">{children}</main>
      </div>
      <ChatAssistant />
    </div>
  );
};
