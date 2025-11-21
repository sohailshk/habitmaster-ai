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
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/onboarding" component={Onboarding} />
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/create-habit" component={CreateHabit} />
      <Route path="/habit/:id" component={HabitDetail} />
      <Route path="/analytics" component={Analytics} />
      <Route path="/ai-coach" component={AICoach} />
      <Route path="/financial" component={Financial} />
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
