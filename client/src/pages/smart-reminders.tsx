import { useQuery } from "@tanstack/react-query";
import { AppHeader } from "@/components/app-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Bell, Clock, TrendingUp, AlertCircle } from "lucide-react";
import type { Habit, HabitCompletion } from "@shared/schema";

export default function SmartReminders() {
  const { data: habits } = useQuery<Habit[]>({ queryKey: ["/api/habits"] });
  const { data: completions } = useQuery<HabitCompletion[]>({ queryKey: ["/api/completions"] });

  const analyzeReminderTiming = (habitId: string) => {
    const habitCompletions = completions?.filter(c => c.habitId === habitId) || [];
    const times: Record<string, number> = {};

    habitCompletions.forEach(c => {
      const hour = new Date(c.completedAt).getHours();
      times[`${hour}:00`] = (times[`${hour}:00`] || 0) + 1;
    });

    const bestTime = Object.entries(times).sort(([, a], [, b]) => b - a)[0];
    return bestTime ? bestTime[0] : null;
  };

  const getCompletionConsistency = (habitId: string) => {
    const habitCompletions = completions?.filter(c => c.habitId === habitId) || [];
    if (habitCompletions.length < 7) return 0;
    
    const last7Days = habitCompletions.filter(c => {
      const date = new Date(c.completedAt);
      return (Date.now() - date.getTime()) < 7 * 24 * 60 * 60 * 1000;
    });
    return Math.round((last7Days.length / 7) * 100);
  };

  return (
    <div className="min-h-screen bg-background">
      <AppHeader />
      <div className="max-w-6xl mx-auto p-6 space-y-6">
        <div className="space-y-2">
          <h1 className="text-4xl md:text-5xl font-bold font-display">Smart Reminders</h1>
          <p className="text-lg text-muted-foreground">
            AI-powered reminder timing based on your completion patterns
          </p>
        </div>

        <div className="grid gap-4">
          {habits?.map(habit => {
            const bestTime = analyzeReminderTiming(habit.id);
            const consistency = getCompletionConsistency(habit.id);

            return (
              <Card key={habit.id} className="hover-elevate">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <CardTitle className="flex items-center gap-2">
                        <Bell className="w-5 h-5 text-primary" />
                        {habit.name}
                      </CardTitle>
                      <CardDescription>Optimal reminder timing</CardDescription>
                    </div>
                    <Badge variant={consistency >= 80 ? "default" : "secondary"}>
                      {consistency}% Consistent
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <p className="text-sm font-medium text-muted-foreground">Current Reminder</p>
                      <p className="text-lg font-semibold">
                        {habit.cueType === 'time' ? (habit.cueDetails as any).time : 'Not set'}
                      </p>
                    </div>
                    <div className="space-y-2">
                      <p className="text-sm font-medium text-muted-foreground">Best Time to Remind</p>
                      <p className="text-lg font-semibold text-chart-2">
                        {bestTime || 'Not enough data'}
                      </p>
                      <p className="text-xs text-muted-foreground">Based on your patterns</p>
                    </div>
                    <div className="space-y-2">
                      <p className="text-sm font-medium text-muted-foreground">Recommendation</p>
                      <p className="text-sm">
                        {consistency >= 80 ? (
                          <span className="text-chart-2">✓ Keep current timing</span>
                        ) : bestTime ? (
                          <span className="text-chart-4">Try {bestTime}</span>
                        ) : (
                          <span className="text-muted-foreground">Need more data</span>
                        )}
                      </p>
                    </div>
                  </div>

                  {consistency < 80 && bestTime && (
                    <Button variant="outline" size="sm" className="w-full">
                      <Clock className="w-4 h-4 mr-2" />
                      Update Reminder to {bestTime}
                    </Button>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>

        {!habits?.length && (
          <Card className="p-12 text-center">
            <AlertCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">No habits yet. Create one to get smart reminders!</p>
          </Card>
        )}
      </div>
    </div>
  );
}
