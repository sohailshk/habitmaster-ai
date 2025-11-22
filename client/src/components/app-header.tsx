import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import {
  LayoutDashboard,
  Plus,
  Zap,
  TrendingUp,
  Trophy,
  Bell,
  ArrowUp,
  Calendar,
  GitBranch,
} from "lucide-react";

const navItems = [
  { icon: LayoutDashboard, label: "Dashboard", href: "/dashboard" },
  { icon: Plus, label: "Create", href: "/create-habit" },
  { icon: Zap, label: "Templates", href: "/templates" },
  { icon: TrendingUp, label: "Analytics", href: "/analytics" },
  { icon: Trophy, label: "Achievements", href: "/achievements" },
];

const advancedItems = [
  { icon: Bell, label: "Reminders", href: "/smart-reminders" },
  { icon: ArrowUp, label: "Progression", href: "/difficulty-progression" },
  { icon: Calendar, label: "Weekly", href: "/weekly-review" },
  { icon: GitBranch, label: "Synergy", href: "/habit-synergy" },
];

export function AppHeader() {
  const [location] = useLocation();

  return (
    <header className="sticky top-0 z-50 w-full bg-background/80 backdrop-blur-sm border-b">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-6">
        {/* Logo */}
        <Link href="/dashboard">
          <div className="flex items-center gap-2 font-bold font-display text-xl hover-elevate cursor-pointer">
            <Zap className="w-5 h-5 text-primary" />
            <span>HabitX</span>
          </div>
        </Link>

        {/* Navigation - Hidden on mobile, visible on tablet+ */}
        <nav className="hidden lg:flex items-center gap-1">
          {navItems.map(({ icon: Icon, label, href }) => {
            const isActive = location === href;
            return (
              <Link key={href} href={href}>
                <Button
                  variant={isActive ? "default" : "ghost"}
                  size="sm"
                  className="flex items-center gap-2"
                  data-testid={`nav-${label.toLowerCase()}`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="hidden xl:inline">{label}</span>
                </Button>
              </Link>
            );
          })}
          <div className="border-l border-border mx-1" />
          {advancedItems.map(({ icon: Icon, label, href }) => {
            const isActive = location === href;
            return (
              <Link key={href} href={href}>
                <Button
                  variant={isActive ? "default" : "ghost"}
                  size="sm"
                  className="flex items-center gap-1"
                  data-testid={`nav-${label.toLowerCase()}`}
                >
                  <Icon className="w-3.5 h-3.5" />
                </Button>
              </Link>
            );
          })}
        </nav>

        {/* Mobile Navigation - Icons only, limited to core items */}
        <nav className="flex lg:hidden items-center gap-1">
          {navItems.slice(0, 4).map(({ icon: Icon, label, href }) => {
            const isActive = location === href;
            return (
              <Link key={href} href={href}>
                <Button
                  variant={isActive ? "default" : "ghost"}
                  size="icon"
                  data-testid={`nav-mobile-${label.toLowerCase()}`}
                >
                  <Icon className="w-4 h-4" />
                </Button>
              </Link>
            );
          })}
        </nav>

        {/* Theme Toggle */}
        <ThemeToggle />
      </div>
    </header>
  );
}
