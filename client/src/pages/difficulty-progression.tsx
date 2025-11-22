import { useQuery, useMutation } from "@tanstack/react-query";
import { AppHeader } from "@/components/app-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { AlertCircle, ArrowUp, Zap, TrendingUp } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Habit, HabitCompletion } from "@shared/schema";

export default function DifficultyProgression() {
  const { toast } = useToast();
  const { data: habits } = useQuery<Habit[]>({ queryKey: ["/api/habits"] });
  const { data: completions } = useQuery<HabitCompletion[]>({ queryKey: ["/api/completions"] });

  const scaleMutation = useMutation({
    mutationFn: (habitId: string) => 
      apiRequest("PATCH", `/api/habits/${habitId}`, { 
        currentLevel: 2 
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/habits"] });
      toast({
        title: "Level up! 🚀",
        description: "You're ready for the next challenge!",
      });
    },
  });

  const getReadinessScore = (habit: Habit) => {
    const habitCompletions = completions?.filter(c => c.habitId === habit.id) || [];
    
    if (habitCompletions.length < 7) return 0;
    
    const last7Days = habitCompletions.filter(c => {
      const date = new Date(c.completedAt);
      return (Date.now() - date.getTime()) < 7 * 24 * 60 * 60 * 1000;
    }).length;

    const last14Days = habitCompletions.filter(c => {
      const date = new Date(c.completedAt);
      return (Date.now() - date.getTime()) < 14 * 24 * 60 * 60 * 1000;
    }).length;

    const consistency7 = (last7Days / 7) * 100;
    const consistency14 = (last14Days / 14) * 100;
    const avgConsistency = (consistency7 + consistency14) / 2;

    return Math.round(avgConsistency);
  };

  const isReadyToScale = (habit: Habit) => {
    return getReadinessScore(habit) >= 85 && habit.currentLevel === 1;
  };

  const readyHabits = habits?.filter(isReadyToScale) || [];
  const almostReadyHabits = habits?.filter(h => 
    getReadinessScore(h) >= 70 && !isReadyToScale(h)
  ) || [];

  return (
    <div className="min-h-screen bg-background">
      <AppHeader />
      <div className="max-w-6xl mx-auto p-6 space-y-6">
        <div className="space-y-2">
          <h1 className="text-4xl md:text-5xl font-bold font-display">Difficulty Progression</h1>
          <p className="text-lg text-muted-foreground">
            Level up your habits when you're ready for bigger challenges
          </p>
        </div>

        {readyHabits.length > 0 && (
          <div className="space-y-4">
            <h2 className="text-2xl font-bold flex items-center gap-2">
              <ArrowUp className="w-6 h-6 text-chart-2" />
              Ready to Level Up 🎯
            </h2>

            <div className="grid gap-4">
              {readyHabits.map(habit => (
                <Card key={habit.id} className="border-2 border-chart-2/50 bg-chart-2/5">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <CardTitle className="flex items-center gap-2">
                          <Zap className="w-5 h-5 text-chart-2" />
                          {habit.name}
                        </CardTitle>
                        <CardDescription>You've mastered the tiny version!</CardDescription>
                      </div>
                      <Badge className="bg-chart-2">
                        {getReadinessScore(habit)}% Ready
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <p className="text-sm font-medium text-muted-foreground">Current Level</p>
                        <p className="text-lg font-semibold">Tiny: {habit.tinyVersion}</p>
                      </div>
                      <div className="space-y-2">
                        <p className="text-sm font-medium text-muted-foreground">Next Level</p>
                        <p className="text-lg font-semibold text-chart-2">Full: {habit.fullVersion}</p>
                      </div>
                    </div>
                    <Button
                      onClick={() => scaleMutation.mutate(habit.id)}
                      disabled={scaleMutation.isPending}
                      className="w-full"
                    >
                      <ArrowUp className="w-4 h-4 mr-2" />
                      Level Up to Full Version
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {almostReadyHabits.length > 0 && (
          <div className="space-y-4">
            <h2 className="text-2xl font-bold flex items-center gap-2">
              <TrendingUp className="w-6 h-6 text-chart-4" />
              Almost There 💪
            </h2>

            <div className="grid gap-4">
              {almostReadyHabits.map(habit => {
                const score = getReadinessScore(habit);
                return (
                  <Card key={habit.id}>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base flex items-center justify-between">
                        <span>{habit.name}</span>
                        <Badge variant="secondary">{score}% Consistent</Badge>
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Readiness</span>
                          <span className="font-medium">{85 - score} more days needed</span>
                        </div>
                        <Progress value={score} className="h-2" />
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Keep up {score < 80 ? "your consistency" : "almost there"} to unlock the full version!
                      </p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        )}

        {!readyHabits.length && !almostReadyHabits.length && (
          <Card className="p-12 text-center">
            <AlertCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">Keep your habits consistent for 1-2 weeks to unlock progression!</p>
          </Card>
        )}
      </div>
    </div>
  );
}
