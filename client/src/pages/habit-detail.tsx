import { useParams, useLocation, Link } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { AppHeader } from "@/components/app-header";
import { 
  ArrowLeft, CheckCircle2, Calendar, Flame, TrendingUp, 
  Trophy, AlertCircle, Zap, ArrowUp, Share2, RefreshCw
} from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { ReminderManager } from "@/components/reminder-manager";
import { Celebration } from "@/components/celebration";
import type { Habit, HabitCompletion } from "@shared/schema";

export default function HabitDetail() {
  const { id } = useParams();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [notes, setNotes] = useState("");

  const { data: habit } = useQuery<Habit>({
    queryKey: ["/api/habits", id],
  });

  const { data: completions } = useQuery<HabitCompletion[]>({
    queryKey: ["/api/completions", id],
  });

  const completeMutation = useMutation({
    mutationFn: async (partial: boolean) => {
      return apiRequest("POST", "/api/completions", {
        habitId: id,
        isPartial: partial,
        notes: notes || null,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/completions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
      setNotes("");
      toast({
        title: "Great work!",
        description: "Habit completed. Every action is a vote for your identity.",
      });
    },
  });

  const levelUpMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("PATCH", `/api/habits/${id}/level-up`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/habits", id] });
      toast({
        title: "Level up!",
        description: "Your habit has grown. Keep building momentum!",
      });
    },
  });

  const undoMutation = useMutation({
    mutationFn: async (completionId: string) => {
      return apiRequest("DELETE", `/api/completions/${completionId}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/completions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
      toast({
        title: "Completion removed",
        description: "No problem! You can try again anytime.",
      });
    },
  });

  const shareMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/share", {
        habitId: id,
        streak: calculateStreak(),
      });
    },
    onSuccess: (data: any) => {
      navigator.clipboard.writeText(`${window.location.origin}/shared/${data.shareCode}`);
      toast({
        title: "Link copied!",
        description: "Share your progress with friends and accountability partners",
      });
    },
  });

  if (!habit) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Loading...</p>
      </div>
    );
  }

  const todayCompletions = completions?.filter(c => {
    const today = new Date().toDateString();
    return new Date(c.completedAt).toDateString() === today;
  }) || [];

  const isCompletedToday = todayCompletions.length > 0;

  const calculateStreak = () => {
    const sorted = completions?.sort((a, b) => 
      new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
    ) || [];
    
    let streak = 0;
    let currentDate = new Date();
    currentDate.setHours(0, 0, 0, 0);

    for (const completion of sorted) {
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

  const streak = calculateStreak();
  const totalCompletions = completions?.length || 0;
  const last7Days = completions?.filter(c => {
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    return new Date(c.completedAt) >= weekAgo;
  }).length || 0;

  const successRate = totalCompletions > 0 
    ? Math.round((last7Days / 7) * 100) 
    : 0;

  // Calendar heatmap data (last 90 days)
  const getHeatmapData = () => {
    const data = [];
    const today = new Date();
    
    for (let i = 89; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);
      
      const dateStr = date.toDateString();
      const completed = completions?.some(c => 
        new Date(c.completedAt).toDateString() === dateStr
      ) || false;
      
      data.push({ date, completed });
    }
    
    return data;
  };

  const heatmapData = getHeatmapData();

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-6xl mx-auto p-6 space-y-6">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setLocation("/dashboard")}
            data-testid="button-back"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="flex-1">
            <h1 className="text-3xl font-bold font-display">{habit.name}</h1>
            <p className="text-muted-foreground">{habit.category}</p>
          </div>
          <Button
            variant="outline"
            onClick={() => shareMutation.mutate()}
            data-testid="button-share"
          >
            <Share2 className="w-4 h-4 mr-2" />
            Share Progress
          </Button>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="md:col-span-2 space-y-6">
            {/* Current Level Card */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Current Level</CardTitle>
                  <Badge variant={
                    habit.currentLevel === 1 ? "secondary" :
                    habit.currentLevel === 2 ? "default" :
                    "destructive"
                  }>
                    Level {habit.currentLevel}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">
                    {habit.currentLevel === 1 ? "Tiny Version" : 
                     habit.currentLevel === 2 ? "Medium Version" : 
                     "Full Version"}
                  </p>
                  <p className="text-lg font-semibold">
                    {habit.currentLevel === 1 ? habit.tinyVersion : 
                     habit.currentLevel === 2 ? habit.fullVersion.substring(0, 60) + "..." :
                     habit.fullVersion}
                  </p>
                </div>

                {habit.currentLevel < 3 && streak >= 14 && (
                  <div className="p-4 bg-chart-1/10 rounded-lg space-y-3">
                    <div className="flex items-center gap-2">
                      <Trophy className="w-5 h-5 text-chart-1" />
                      <p className="font-semibold">Ready to level up!</p>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      You've maintained a 14-day streak. Consider increasing the difficulty.
                    </p>
                    <Button 
                      onClick={() => levelUpMutation.mutate()}
                      disabled={levelUpMutation.isPending}
                      data-testid="button-level-up"
                    >
                      <ArrowUp className="w-4 h-4 mr-2" />
                      {levelUpMutation.isPending ? "Leveling up..." : "Level Up"}
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Habit Loop */}
            <Card>
              <CardHeader>
                <CardTitle>Habit Loop</CardTitle>
                <CardDescription>Cue → Routine → Reward</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <p className="text-sm font-medium text-muted-foreground">Cue</p>
                  <p>
                    {habit.cueType === 'time' && `Daily at ${(habit.cueDetails as any).time}`}
                    {habit.cueType === 'location' && `When at ${(habit.cueDetails as any).location}`}
                    {habit.cueType === 'after_action' && `After ${(habit.cueDetails as any).action}`}
                  </p>
                </div>
                <Separator />
                <div className="space-y-2">
                  <p className="text-sm font-medium text-muted-foreground">Routine</p>
                  <p>{habit.routine}</p>
                </div>
                <Separator />
                <div className="space-y-2">
                  <p className="text-sm font-medium text-muted-foreground">Reward</p>
                  <p>{habit.reward}</p>
                </div>
                {habit.ifThenPlan && (
                  <>
                    <Separator />
                    <div className="space-y-2">
                      <p className="text-sm font-medium text-muted-foreground">If-Then Plan</p>
                      <p className="italic">{habit.ifThenPlan}</p>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>

            {/* Completion Tracking */}
            <Card>
              <CardHeader>
                <CardTitle>Track Completion</CardTitle>
                <CardDescription>
                  {isCompletedToday 
                    ? "Great job! You completed this habit today." 
                    : "Mark as complete to maintain your streak"}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {!isCompletedToday && (
                  <>
                    <Textarea
                      placeholder="Optional: Add reflection notes..."
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      data-testid="input-completion-notes"
                    />
                    <div className="flex gap-2">
                      <Button
                        onClick={() => completeMutation.mutate(false)}
                        disabled={completeMutation.isPending}
                        className="flex-1"
                        data-testid="button-complete-full"
                      >
                        <CheckCircle2 className="w-4 h-4 mr-2" />
                        Complete
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => completeMutation.mutate(true)}
                        disabled={completeMutation.isPending}
                        data-testid="button-complete-partial"
                      >
                        Partial
                      </Button>
                    </div>
                  </>
                )}

                {isCompletedToday && todayCompletions[0].notes && (
                  <div className="p-4 bg-muted rounded-lg">
                    <p className="text-sm font-medium mb-1">Today's Notes</p>
                    <p className="text-sm">{todayCompletions[0].notes}</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Calendar Heatmap */}
            <Card>
              <CardHeader>
                <CardTitle>90-Day Streak Calendar</CardTitle>
                <CardDescription>Your consistency over the last 3 months</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-10 gap-1">
                  {heatmapData.map((day, i) => (
                    <div
                      key={i}
                      className={`aspect-square rounded-sm ${
                        day.completed 
                          ? 'bg-chart-2' 
                          : 'bg-muted'
                      }`}
                      title={day.date.toLocaleDateString()}
                      data-testid={`heatmap-day-${i}`}
                    />
                  ))}
                </div>
                <div className="flex items-center justify-between mt-4 text-sm text-muted-foreground">
                  <span>90 days ago</span>
                  <span>Today</span>
                </div>
              </CardContent>
            </Card>

            {/* Relapse Recovery */}
            {streak === 0 && totalCompletions > 0 && (
              <Card className="border-chart-4">
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <RefreshCw className="w-5 h-5 text-chart-4" />
                    <CardTitle>Bounce Back</CardTitle>
                  </div>
                  <CardDescription>
                    Everyone misses days. What matters is getting back on track.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm">
                    No shame, no judgment. You've done this {totalCompletions} times before. 
                    You can do it again.
                  </p>
                  <div className="space-y-2">
                    <p className="text-sm font-medium">Micro Fallback Options:</p>
                    <div className="space-y-2">
                      <Button 
                        variant="outline" 
                        className="w-full justify-start"
                        onClick={() => completeMutation.mutate(false)}
                        data-testid="button-fallback-tiny"
                      >
                        <Zap className="w-4 h-4 mr-2" />
                        Just do the tiny version: {habit.tinyVersion}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar Stats */}
          <div className="space-y-6">
            <Card>
              <CardContent className="p-6 text-center space-y-2">
                <Flame className="w-12 h-12 mx-auto text-chart-4" />
                <div className="text-5xl font-bold font-mono" data-testid="text-streak">
                  {streak}
                </div>
                <p className="text-sm text-muted-foreground">Day Streak</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Weekly Success Rate</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-3xl font-bold font-mono">{successRate}%</span>
                  <TrendingUp className={`w-5 h-5 ${successRate >= 70 ? 'text-chart-2' : 'text-muted-foreground'}`} />
                </div>
                <Progress value={successRate} className="h-2" />
                <p className="text-sm text-muted-foreground">
                  {last7Days} of 7 days completed
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Statistics</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Total Completions</span>
                  <span className="font-semibold">{totalCompletions}</span>
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Current Level</span>
                  <Badge variant="outline">Level {habit.currentLevel}</Badge>
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Difficulty</span>
                  <Badge variant="outline">{habit.difficulty}/5</Badge>
                </div>
              </CardContent>
            </Card>

            {habit.isFinancial && (
              <Card className="border-chart-2">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Financial Impact</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="text-2xl font-bold font-mono">
                    ${((habit.financialAmount || 0) / 100).toFixed(2)}
                  </div>
                  <p className="text-sm text-muted-foreground">
                    per {habit.financialFrequency}
                  </p>
                  <Separator className="my-2" />
                  <div className="text-sm">
                    <p className="text-muted-foreground">Total saved:</p>
                    <p className="font-semibold text-lg">
                      ${(totalCompletions * ((habit.financialAmount || 0) / 100)).toFixed(2)}
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Reminder Manager */}
            <ReminderManager habitId={habit.id} />
          </div>
        </div>

        {/* Celebration Component */}
        <Celebration streak={streak} completionCount={totalCompletions} />
      </div>
    </div>
  );
}
