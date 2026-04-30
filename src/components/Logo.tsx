import { Activity } from "lucide-react";

export const Logo = ({ className = "" }: { className?: string }) => (
  <div className={`flex items-center gap-2 ${className}`}>
    <div className="relative">
      <div className="w-9 h-9 rounded-xl gradient-primary flex items-center justify-center shadow-glow">
        <Activity className="w-5 h-5 text-primary-foreground" strokeWidth={2.5} />
      </div>
    </div>
    <span className="font-display font-bold text-xl tracking-tight">
      Medi<span className="text-gradient">Core</span>
    </span>
  </div>
);
