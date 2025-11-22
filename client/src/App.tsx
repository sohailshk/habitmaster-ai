import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/theme-provider";
import Onboarding from "@/pages/onboarding";
import Dashboard from "@/pages/dashboard";
import CreateHabit from "@/pages/create-habit";
import HabitDetail from "@/pages/habit-detail";
import Analytics from "@/pages/analytics";
import AICoach from "@/pages/ai-coach";
import Financial from "@/pages/financial";
import Templates from "@/pages/templates";
import Achievements from "@/pages/achievements";
import SmartReminders from "@/pages/smart-reminders";
import DifficultyProgression from "@/pages/difficulty-progression";
import WeeklyReview from "@/pages/weekly-review";
import HabitSynergy from "@/pages/habit-synergy";
import Identities from "@/pages/identities";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/onboarding" component={Onboarding} />
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/identities" component={Identities} />
      <Route path="/create-habit" component={CreateHabit} />
      <Route path="/habit/:id" component={HabitDetail} />
      <Route path="/analytics" component={Analytics} />
      <Route path="/ai-coach" component={AICoach} />
      <Route path="/financial" component={Financial} />
      <Route path="/templates" component={Templates} />
      <Route path="/achievements" component={Achievements} />
      <Route path="/smart-reminders" component={SmartReminders} />
      <Route path="/difficulty-progression" component={DifficultyProgression} />
      <Route path="/weekly-review" component={WeeklyReview} />
      <Route path="/habit-synergy" component={HabitSynergy} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="light" storageKey="habitx-theme">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
