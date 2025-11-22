import { useQuery } from "@tanstack/react-query";
import { useLocation, Link } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AppHeader } from "@/components/app-header";
import { TrendingUp, Calendar, Target, Award, ArrowLeft } from "lucide-react";
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import type { Habit, HabitCompletion } from "@shared/schema";

export default function Analytics() {
  const [location] = useLocation();
  const { data: habits } = useQuery<Habit[]>({
    queryKey: ["/api/habits"],
  });

  const { data: completions } = useQuery<HabitCompletion[]>({
    queryKey: ["/api/completions"],
  });

  // Weekly trend data (last 12 weeks)
  const getWeeklyTrend = () => {
    const weeks = [];
    const today = new Date();
    
    for (let i = 11; i >= 0; i--) {
      const weekStart = new Date(today);
      weekStart.setDate(weekStart.getDate() - (i * 7));
      weekStart.setHours(0, 0, 0, 0);
      
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekEnd.getDate() + 6);
      weekEnd.setHours(23, 59, 59, 999);
      
      const weekCompletions = completions?.filter(c => {
        const date = new Date(c.completedAt);
        return date >= weekStart && date <= weekEnd;
      }).length || 0;
      
      weeks.push({
        week: `Week ${12 - i}`,
        completions: weekCompletions,
      });
    }
    
    return weeks;
  };

  // Category breakdown
  const getCategoryData = () => {
    const categories = new Map<string, number>();
    
    habits?.forEach(habit => {
      const count = completions?.filter(c => c.habitId === habit.id).length || 0;
      const current = categories.get(habit.category) || 0;
      categories.set(habit.category, current + count);
    });
    
    const colors = {
      health: "#10b981",
      productivity: "#3b82f6",
      fitness: "#f59e0b",
      learning: "#8b5cf6",
      financial: "#ef4444",
      mindfulness: "#06b6d4",
    };
    
    return Array.from(categories.entries()).map(([category, value]) => ({
      name: category,
      value,
      color: colors[category as keyof typeof colors] || "#6b7280",
    }));
  };

  // Daily completion rate (last 30 days)
  const getDailyRate = () => {
    const days = [];
    const today = new Date();
    const habitCount = habits?.length || 1;
    
    for (let i = 29; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);
      
      const dateStr = date.toDateString();
      const dayCompletions = completions?.filter(c => 
        new Date(c.completedAt).toDateString() === dateStr
      ).length || 0;
      
      days.push({
        date: `${date.getMonth() + 1}/${date.getDate()}`,
        rate: Math.round((dayCompletions / habitCount) * 100),
      });
    }
    
    return days;
  };

  const weeklyTrend = getWeeklyTrend();
  const categoryData = getCategoryData();
  const dailyRate = getDailyRate();

  // Calculate compounding projection
  const getCompoundingProjection = () => {
    const data = [];
    const baseImprovement = 1.01; // 1% daily improvement
    
    for (let day = 0; day <= 365; day += 30) {
      const value = Math.pow(baseImprovement, day);
      data.push({
        day,
        improvement: ((value - 1) * 100).toFixed(1),
      });
    }
    
    return data;
  };

  const compoundingData = getCompoundingProjection();

  const totalCompletions = completions?.length || 0;
  const avgPerDay = habits?.length ? (completions?.filter(c => {
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    return new Date(c.completedAt) >= weekAgo;
  }).length || 0) / 7 : 0;

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto p-6 space-y-8">
        <div className="flex items-center gap-4">
          <Link href="/dashboard">
            <Button variant="ghost" size="icon" data-testid="button-back">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold font-display">Analytics & Insights</h1>
            <p className="text-muted-foreground">
              Track your progress and see the compound effect
            </p>
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-6 space-y-2">
              <Award className="w-5 h-5 text-chart-1" />
              <div className="text-3xl font-bold font-mono" data-testid="stat-total-completions">
                {totalCompletions}
              </div>
              <p className="text-sm text-muted-foreground">Total Completions</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 space-y-2">
              <TrendingUp className="w-5 h-5 text-chart-2" />
              <div className="text-3xl font-bold font-mono" data-testid="stat-avg-per-day">
                {avgPerDay.toFixed(1)}
              </div>
              <p className="text-sm text-muted-foreground">Avg Per Day (7d)</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 space-y-2">
              <Target className="w-5 h-5 text-chart-3" />
              <div className="text-3xl font-bold font-mono" data-testid="stat-active-habits">
                {habits?.length || 0}
              </div>
              <p className="text-sm text-muted-foreground">Active Habits</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 space-y-2">
              <Calendar className="w-5 h-5 text-chart-4" />
              <div className="text-3xl font-bold font-mono">
                {habits?.filter(h => h.currentLevel >= 2).length || 0}
              </div>
              <p className="text-sm text-muted-foreground">Leveled Up</p>
            </CardContent>
          </Card>
        </div>

        {/* Weekly Trend */}
        <Card>
          <CardHeader>
            <CardTitle>12-Week Completion Trend</CardTitle>
            <CardDescription>Total habit completions per week</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={weeklyTrend}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis dataKey="week" className="text-xs" />
                <YAxis className="text-xs" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px'
                  }}
                />
                <Legend />
                <Line 
                  type="monotone" 
                  dataKey="completions" 
                  stroke="hsl(var(--chart-1))" 
                  strokeWidth={2}
                  dot={{ fill: 'hsl(var(--chart-1))' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Daily Completion Rate */}
          <Card>
            <CardHeader>
              <CardTitle>30-Day Completion Rate</CardTitle>
              <CardDescription>Percentage of habits completed each day</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={dailyRate}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="date" className="text-xs" />
                  <YAxis className="text-xs" />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px'
                    }}
                  />
                  <Bar dataKey="rate" fill="hsl(var(--chart-2))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Category Breakdown */}
          <Card>
            <CardHeader>
              <CardTitle>Habit Categories</CardTitle>
              <CardDescription>Distribution of completions by category</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px'
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex flex-wrap gap-2 mt-4 justify-center">
                {categoryData.map((cat, i) => (
                  <Badge key={i} variant="outline" style={{ borderColor: cat.color }}>
                    {cat.name}: {cat.value}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Compounding Visualizer */}
        <Card className="border-2 border-chart-1">
          <CardHeader>
            <div className="flex items-center gap-2">
              <TrendingUp className="w-6 h-6 text-chart-1" />
              <div>
                <CardTitle>The Compound Effect</CardTitle>
                <CardDescription>
                  Small improvements compound into extraordinary results
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 bg-gradient-to-r from-chart-1/10 to-chart-2/10 rounded-lg">
              <p className="text-sm mb-2">
                <strong>1% better every day</strong> = 37x improvement in a year
              </p>
              <p className="text-sm text-muted-foreground">
                If you get 1% better each day for one year, you'll end up 37 times better by the time you're done.
              </p>
            </div>

            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={compoundingData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis 
                  dataKey="day" 
                  className="text-xs"
                  label={{ value: 'Days', position: 'insideBottom', offset: -5 }}
                />
                <YAxis 
                  className="text-xs"
                  label={{ value: '% Improvement', angle: -90, position: 'insideLeft' }}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px'
                  }}
                  formatter={(value: any) => [`${value}%`, 'Improvement']}
                />
                <Line 
                  type="monotone" 
                  dataKey="improvement" 
                  stroke="hsl(var(--chart-1))" 
                  strokeWidth={3}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>

            <div className="grid md:grid-cols-3 gap-4 text-center">
              <div>
                <div className="text-2xl font-bold font-mono text-chart-1">37x</div>
                <p className="text-sm text-muted-foreground">After 1 year</p>
              </div>
              <div>
                <div className="text-2xl font-bold font-mono text-chart-2">3x</div>
                <p className="text-sm text-muted-foreground">After 4 months</p>
              </div>
              <div>
                <div className="text-2xl font-bold font-mono text-chart-3">1.44x</div>
                <p className="text-sm text-muted-foreground">After 1 month</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Habit Performance */}
        <Card>
          <CardHeader>
            <CardTitle>Habit Performance</CardTitle>
            <CardDescription>Individual habit statistics</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {habits?.map(habit => {
                const habitCompletions = completions?.filter(c => c.habitId === habit.id).length || 0;
                const last7 = completions?.filter(c => {
                  const weekAgo = new Date();
                  weekAgo.setDate(weekAgo.getDate() - 7);
                  return c.habitId === habit.id && new Date(c.completedAt) >= weekAgo;
                }).length || 0;
                const weeklyRate = Math.round((last7 / 7) * 100);
                
                return (
                  <div key={habit.id} className="flex items-center gap-4 p-4 rounded-lg border">
                    <div className="flex-1">
                      <h3 className="font-semibold">{habit.name}</h3>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge variant="outline" className="text-xs">{habit.category}</Badge>
                        <span className="text-sm text-muted-foreground">
                          {habitCompletions} completions
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold font-mono">{weeklyRate}%</div>
                      <p className="text-xs text-muted-foreground">7-day rate</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
