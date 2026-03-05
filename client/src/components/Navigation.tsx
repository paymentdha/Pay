import { Link, useLocation } from "wouter";
import { CreditCard, Activity, ArrowLeftRight } from "lucide-react";
import { clsx } from "clsx";

export function Navigation() {
  const [location] = useLocation();

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass-panel border-b border-border/50">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
            <ArrowLeftRight className="w-5 h-5" />
          </div>
          <span className="font-display font-bold text-lg text-foreground tracking-tight">
            PayFlow<span className="text-primary">.</span>
          </span>
        </div>

        <div className="flex items-center gap-1 sm:gap-4">
          <Link 
            href="/" 
            className={clsx(
              "px-4 py-2 rounded-full text-sm font-medium transition-all",
              location === "/" 
                ? "bg-foreground text-background shadow-md" 
                : "text-muted-foreground hover:text-foreground hover:bg-black/5 dark:hover:bg-white/5"
            )}
          >
            <div className="flex items-center gap-2">
              <CreditCard className="w-4 h-4" />
              <span className="hidden sm:inline">Checkout</span>
            </div>
          </Link>
          <Link 
            href="/dashboard" 
            className={clsx(
              "px-4 py-2 rounded-full text-sm font-medium transition-all",
              location === "/dashboard" 
                ? "bg-foreground text-background shadow-md" 
                : "text-muted-foreground hover:text-foreground hover:bg-black/5 dark:hover:bg-white/5"
            )}
          >
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4" />
              <span className="hidden sm:inline">Dashboard</span>
            </div>
          </Link>
        </div>
      </div>
    </nav>
  );
}
