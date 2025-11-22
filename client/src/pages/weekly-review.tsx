import { useQuery } from "@tanstack/react-query";
import { AppHeader } from "@/components/app-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { Calendar, TrendingUp, Target, Zap } from "lucide-react";
import type { Habit, HabitCompletion } from "@shared/schema";

export default function WeeklyReview() {
  const { data: habits } = useQuery<Habit[]>({ queryKey: ["/api/habits"] });
  const { data: completions } = useQuery<HabitCompletion[]>({ queryKey: ["/api/completions"] });

  const getWeeklyData = () => {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const today = new Date();
    const data = [];

    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);

      const nextDate = new Date(date);
      nextDate.setDate(nextDate.getDate() + 1);

      const dayCompletions = completions?.filter(c => {
        const cDate = new Date(c.completedAt);
        return cDate >= date && cDate < nextDate;
      }).length || 0;

      data.push({
        day: days[date.getDay()],
        completions: dayCompletions,
        date: date.toLocaleDateString(),
      });
    }

    return data;
  };

  const getHabitPerformance = () => {
    const today = new Date();
    const weekStart = new Date(today);
    weekStart.setDate(weekStart.getDate() - 6);
    weekStart.setHours(0, 0, 0, 0);

    return habits?.map(habit => {
      const habitCompletions = completions?.filter(c => 
        c.habitId === habit.id && new Date(c.completedAt) >= weekStart
      ) || [];

      return {
        name: habit.name,
        completions: habitCompletions.length,
        goal: habit.weeklyGoal || 7,
        percentage: Math.round((habitCompletions.length / (habit.weeklyGoal || 7)) * 100),
      };
    }) || [];
  };

  const getTotalStats = () => {
    const today = new Date();
    const weekStart = new Date(today);
    weekStart.setDate(weekStart.getDate() - 6);
    weekStart.setHours(0, 0, 0, 0);

    const weekCompletions = completions?.filter(c => 
      new Date(c.completedAt) >= weekStart
    ) || [];

    const bestDay = getWeeklyData().reduce((best, current) => 
      current.completions > best.completions ? current : best
    );

    return {
      total: weekCompletions.length,
      average: Math.round(weekCompletions.length / 7),
      bestDay: bestDay.day,
      bestCount: bestDay.completions,
    };
  };

  const weeklyData = getWeeklyData();
  const habitPerformance = getHabitPerformance();
  const stats = getTotalStats();

  const chartColors = ['#ec4899', '#3b82f6', '#10b981', '#f59e0b'];

  return (
    <div className="min-h-screen bg-background">
      <AppHeader />
      <div className="max-w-6xl mx-auto p-6 space-y-6">
        <div className="space-y-2">
          <h1 className="text-4xl md:text-5xl font-bold font-display">Weekly Review</h1>
          <p className="text-lg text-muted-foreground">
            Your weekly habit performance and insights
          </p>
        </div>

        {/* Weekly Stats */}
        <div className="grid md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-6 space-y-2">
              <div className="flex items-center justify-between">
                <Zap className="w-5 h-5 text-chart-1" />
                <span className="text-3xl font-bold" data-testid="stat-weekly-total">
                  {stats.total}
                </span>
              </div>
              <p className="text-sm text-muted-foreground">Total Completions</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 space-y-2">
              <div className="flex items-center justify-between">
                <Target className="w-5 h-5 text-chart-2" />
                <span className="text-3xl font-bold">{stats.average}</span>
              </div>
              <p className="text-sm text-muted-foreground">Daily Average</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 space-y-2">
              <div className="flex items-center justify-between">
                <TrendingUp className="w-5 h-5 text-chart-4" />
                <span className="text-3xl font-bold">{stats.bestCount}</span>
              </div>
              <p className="text-sm text-muted-foreground">Best Day: {stats.bestDay}</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 space-y-2">
              <div className="flex items-center justify-between">
                <Calendar className="w-5 h-5 text-chart-3" />
                <span className="text-3xl font-bold">{habits?.length || 0}</span>
              </div>
              <p className="text-sm text-muted-foreground">Active Habits</p>
            </CardContent>
          </Card>
        </div>

        {/* Weekly Trend Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Daily Completions Trend</CardTitle>
            <CardDescription>Completions by day this week</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={weeklyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="completions" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Habit Performance */}
        <Card>
          <CardHeader>
            <CardTitle>Habit Performance</CardTitle>
            <CardDescription>Weekly goal progress for each habit</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {habitPerformance.map(habit => (
              <div key={habit.name} className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-medium">{habit.name}</span>
                  <Badge variant={habit.percentage >= 100 ? "default" : "secondary"}>
                    {habit.completions}/{habit.goal}
                  </Badge>
                </div>
                <Progress value={Math.min(habit.percentage, 100)} className="h-2" />
                <p className="text-xs text-muted-foreground">
                  {habit.percentage >= 100 ? '✓ Goal reached!' : `${100 - habit.percentage}% to goal`}
                </p>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Key Insights */}
        <Card className="border-primary/20 bg-primary/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5" />
              Key Insights
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm">
              ✨ <span className="font-medium">Best Performance:</span> You completed <span className="text-chart-4 font-semibold">{stats.bestCount}</span> habits on <span className="font-semibold">{stats.bestDay}</span>
            </p>
            {stats.average >= 5 && (
              <p className="text-sm">
                🔥 <span className="font-medium">Consistency is Strong:</span> You're averaging <span className="text-chart-2 font-semibold">{stats.average}</span> completions per day
              </p>
            )}
            {habitPerformance.filter(h => h.percentage >= 100).length > 0 && (
              <p className="text-sm">
                🎯 <span className="font-medium">Goals Achieved:</span> {habitPerformance.filter(h => h.percentage >= 100).length} habits hit their weekly target
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
