import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { ReflectionPrompt } from "@/components/reflection-prompt";
import { AppHeader } from "@/components/app-header";
import { 
  Plus, Flame, Target, TrendingUp, Brain, 
  Calendar, CheckCircle2, Circle, Award, Zap, Trophy, Settings
} from "lucide-react";
import type { Habit, HabitCompletion, IdentityAnchor } from "@shared/schema";

export default function Dashboard() {
  const { data: identity, isLoading: identityLoading } = useQuery<IdentityAnchor>({
    queryKey: ["/api/identity"],
    staleTime: 0,
    gcTime: 0,
  });

  const { data: habits, isLoading: habitsLoading } = useQuery<Habit[]>({
    queryKey: ["/api/habits"],
  });

  const { data: completions, isLoading: completionsLoading } = useQuery<HabitCompletion[]>({
    queryKey: ["/api/completions"],
  });

  const { data: stats } = useQuery<{
    totalHabits: number;
    completedToday: number;
    longestStreak: number;
    totalCompletions: number;
  }>({
    queryKey: ["/api/stats"],
  });

  const todayCompletions = new Set(
    completions?.filter(c => {
      const today = new Date().toDateString();
      return new Date(c.completedAt).toDateString() === today;
    }).map(c => c.habitId)
  );

  const calculateStreak = (habitId: string) => {
    const habitCompletions = completions?.filter(c => c.habitId === habitId)
      .sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()) || [];
    
    let streak = 0;
    let currentDate = new Date();
    currentDate.setHours(0, 0, 0, 0);

    for (const completion of habitCompletions) {
      const completionDate = new Date(completion.completedAt);
      completionDate.setHours(0, 0, 0, 0);
      
      const daysDiff = Math.floor((currentDate.getTime() - completionDate.getTime()) / (1000 * 60 * 60 * 24));
      
      if (daysDiff === streak) {
        streak++;
      } else {
        break;
      }
    }
    
    return streak;
  };

  if (!identity && !identityLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/5 to-background p-6">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle className="font-display">Welcome to HabitX-Prime</CardTitle>
            <CardDescription>Let's start by defining your identity</CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/onboarding">
              <Button className="w-full" size="lg" data-testid="button-start-onboarding">
                Begin Your Journey
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const todayProgress = habits?.length ? (todayCompletions.size / habits.length) * 100 : 0;

  return (
    <div className="min-h-screen bg-background">
      <AppHeader />
      <div className="max-w-7xl mx-auto p-6 space-y-8">
        {/* Identity Banner */}
        {identityLoading ? (
          <Skeleton className="h-32 w-full" />
        ) : identity && (
          <Card className="bg-gradient-to-r from-primary/10 via-chart-1/10 to-chart-2/10 border-2">
            <CardContent className="p-8">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-4 flex-1">
                  <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                    <Target className="w-8 h-8 text-primary" />
                  </div>
                  <div className="flex-1 space-y-2">
                    <h2 className="text-sm font-medium text-muted-foreground">Your Identity</h2>
                    <p className="text-2xl md:text-3xl font-semibold font-display leading-relaxed" data-testid="text-identity">
                      {identity.statement}
                    </p>
                  </div>
                </div>
                <Link href="/identities">
                  <Button variant="outline" size="sm" data-testid="button-manage-identities">
                    <Settings className="w-4 h-4" />
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Stats Overview */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-6 space-y-2">
              <div className="flex items-center justify-between">
                <Zap className="w-5 h-5 text-muted-foreground" />
                <span className="text-3xl font-bold font-mono" data-testid="stat-total-habits">
                  {stats?.totalHabits || 0}
                </span>
              </div>
              <p className="text-sm text-muted-foreground">Active Habits</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 space-y-2">
              <div className="flex items-center justify-between">
                <CheckCircle2 className="w-5 h-5 text-chart-2" />
                <span className="text-3xl font-bold font-mono" data-testid="stat-completed-today">
                  {todayCompletions.size}
                </span>
              </div>
              <p className="text-sm text-muted-foreground">Done Today</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 space-y-2">
              <div className="flex items-center justify-between">
                <Flame className="w-5 h-5 text-chart-4" />
                <span className="text-3xl font-bold font-mono" data-testid="stat-longest-streak">
                  {stats?.longestStreak || 0}
                </span>
              </div>
              <p className="text-sm text-muted-foreground">Longest Streak</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 space-y-2">
              <div className="flex items-center justify-between">
                <Award className="w-5 h-5 text-chart-3" />
                <span className="text-3xl font-bold font-mono" data-testid="stat-total-completions">
                  {stats?.totalCompletions || 0}
                </span>
              </div>
              <p className="text-sm text-muted-foreground">Total Wins</p>
            </CardContent>
          </Card>
        </div>

        {/* Today's Progress */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
            <div>
              <CardTitle>Today's Progress</CardTitle>
              <CardDescription>
                {todayCompletions.size} of {habits?.length || 0} habits completed
              </CardDescription>
            </div>
            <span className="text-2xl font-bold font-mono">
              {Math.round(todayProgress)}%
            </span>
          </CardHeader>
          <CardContent>
            <Progress value={todayProgress} className="h-3" data-testid="progress-today" />
          </CardContent>
        </Card>

        {/* Habits List */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold font-display">Your Habits</h2>
            <div className="flex gap-2">
              <Link href="/ai-coach">
                <Button variant="outline" data-testid="button-ai-coach">
                  <Brain className="w-4 h-4 mr-2" />
                  AI Coach
                </Button>
              </Link>
              <Link href="/analytics">
                <Button variant="outline" data-testid="button-analytics">
                  <TrendingUp className="w-4 h-4 mr-2" />
                  Analytics
                </Button>
              </Link>
              <Link href="/create-habit">
                <Button data-testid="button-create-habit">
                  <Plus className="w-4 h-4 mr-2" />
                  New Habit
                </Button>
              </Link>
            </div>
          </div>

          {habitsLoading || completionsLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map(i => <Skeleton key={i} className="h-32" />)}
            </div>
          ) : habits && habits.length > 0 ? (
            <div className="grid md:grid-cols-2 gap-4">
              {habits.map((habit) => {
                const isCompleted = todayCompletions.has(habit.id);
                const streak = calculateStreak(habit.id);
                
                return (
                  <Link key={habit.id} href={`/habit/${habit.id}`}>
                    <Card className="hover-elevate cursor-pointer">
                      <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0 pb-3">
                        <div className="flex-1 space-y-1">
                          <div className="flex items-center gap-2">
                            <CardTitle className="text-lg">{habit.name}</CardTitle>
                            {isCompleted && (
                              <CheckCircle2 className="w-5 h-5 text-chart-2" data-testid={`icon-completed-${habit.id}`} />
                            )}
                          </div>
                          <CardDescription className="text-sm">
                            {habit.currentLevel === 1 ? habit.tinyVersion : 
                             habit.currentLevel === 2 ? "Medium: " + habit.fullVersion.substring(0, 40) + "..." :
                             habit.fullVersion}
                          </CardDescription>
                        </div>
                        <Badge variant={
                          habit.difficulty <= 2 ? "secondary" : 
                          habit.difficulty <= 3 ? "default" : 
                          "destructive"
                        }>
                          Level {habit.currentLevel}
                        </Badge>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div className="flex items-center justify-between text-sm">
                          <div className="flex items-center gap-2">
                            <Flame className="w-4 h-4 text-chart-4" />
                            <span className="font-medium" data-testid={`streak-${habit.id}`}>
                              {streak} day streak
                            </span>
                          </div>
                          <Badge variant="outline">
                            {habit.category}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-muted-foreground" />
                          <span className="text-sm text-muted-foreground">
                            {habit.cueType === 'time' && `Daily at ${(habit.cueDetails as any).time}`}
                            {habit.cueType === 'after_action' && `After ${(habit.cueDetails as any).action}`}
                            {habit.cueType === 'location' && `At ${(habit.cueDetails as any).location}`}
                          </span>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                );
              })}
            </div>
          ) : (
            <Card className="p-12 text-center">
              <div className="flex flex-col items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                  <Plus className="w-8 h-8 text-primary" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-xl font-semibold font-display">No habits yet</h3>
                  <p className="text-muted-foreground">
                    Start building your first tiny habit to begin your transformation
                  </p>
                </div>
                <Link href="/create-habit">
                  <Button size="lg" data-testid="button-create-first-habit">
                    Create Your First Habit
                  </Button>
                </Link>
              </div>
            </Card>
          )}

          {/* Daily Reflection Prompt */}
          {habits && habits.length > 0 && (
            <div className="mt-6">
              <ReflectionPrompt />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
