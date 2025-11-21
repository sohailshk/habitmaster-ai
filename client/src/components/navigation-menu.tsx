import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { 
  LayoutDashboard, 
  Plus, 
  TrendingUp, 
  Brain, 
  DollarSign, 
  Zap, 
  Trophy 
} from "lucide-react";

export function NavigationMenu() {
  return (
    <nav className="flex gap-1 flex-wrap">
      <Link href="/dashboard">
        <Button variant="ghost" size="sm" data-testid="nav-dashboard">
          <LayoutDashboard className="w-4 h-4 mr-2" />
          Dashboard
        </Button>
      </Link>
      <Link href="/create-habit">
        <Button variant="ghost" size="sm" data-testid="nav-create">
          <Plus className="w-4 h-4 mr-2" />
          Create
        </Button>
      </Link>
      <Link href="/templates">
        <Button variant="ghost" size="sm" data-testid="nav-templates">
          <Zap className="w-4 h-4 mr-2" />
          Templates
        </Button>
      </Link>
      <Link href="/analytics">
        <Button variant="ghost" size="sm" data-testid="nav-analytics">
          <TrendingUp className="w-4 h-4 mr-2" />
          Analytics
        </Button>
      </Link>
      <Link href="/ai-coach">
        <Button variant="ghost" size="sm" data-testid="nav-coach">
          <Brain className="w-4 h-4 mr-2" />
          Coach
        </Button>
      </Link>
      <Link href="/financial">
        <Button variant="ghost" size="sm" data-testid="nav-financial">
          <DollarSign className="w-4 h-4 mr-2" />
          Financial
        </Button>
      </Link>
      <Link href="/achievements">
        <Button variant="ghost" size="sm" data-testid="nav-achievements">
          <Trophy className="w-4 h-4 mr-2" />
          Achievements
        </Button>
      </Link>
    </nav>
  );
}
