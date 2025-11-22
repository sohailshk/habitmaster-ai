import { AppHeader } from "@/components/app-header";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft, DollarSign, TrendingUp, PiggyBank, Wallet, Target } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import type { Habit, HabitCompletion } from "@shared/schema";

export default function Financial() {
  const { data: habits } = useQuery<Habit[]>({
    queryKey: ["/api/habits"],
  });

  const { data: completions } = useQuery<HabitCompletion[]>({
    queryKey: ["/api/completions"],
  });

  const financialHabits = habits?.filter(h => h.isFinancial) || [];

  // Calculate total savings
  const calculateSavings = (habit: Habit) => {
    const habitCompletions = completions?.filter(c => c.habitId === habit.id).length || 0;
    return habitCompletions * ((habit.financialAmount || 0) / 100);
  };

  const totalSaved = financialHabits.reduce((sum, habit) => sum + calculateSavings(habit), 0);

  // Monthly projection
  const monthlyTotal = financialHabits.reduce((sum, habit) => {
    const perCompletion = (habit.financialAmount || 0) / 100;
    const multiplier = 
      habit.financialFrequency === 'daily' ? 30 :
      habit.financialFrequency === 'weekly' ? 4 :
      1;
    return sum + (perCompletion * multiplier);
  }, 0);

  // Yearly projection
  const yearlyTotal = monthlyTotal * 12;

  // 10-year compound interest projection (assuming 7% annual return)
  const getCompoundProjection = () => {
    const data = [];
    const monthlyContribution = monthlyTotal;
    const annualRate = 0.07;
    const monthlyRate = annualRate / 12;
    
    for (let year = 0; year <= 10; year++) {
      const months = year * 12;
      let balance = 0;
      
      for (let m = 0; m < months; m++) {
        balance = (balance + monthlyContribution) * (1 + monthlyRate);
      }
      
      data.push({
        year,
        balance: balance.toFixed(2),
        contributions: (monthlyContribution * months).toFixed(2),
      });
    }
    
    return data;
  };

  const projectionData = getCompoundProjection();

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-6xl mx-auto p-6 space-y-8">
        <div className="flex items-center gap-4">
          <Link href="/dashboard">
            <Button variant="ghost" size="icon" data-testid="button-back">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div className="flex-1">
            <div className="flex items-center gap-3">
              <DollarSign className="w-8 h-8 text-chart-2" />
              <h1 className="text-3xl font-bold font-display">Financial Automation</h1>
            </div>
            <p className="text-muted-foreground mt-1">
              Pay yourself first with automated savings habits
            </p>
          </div>
          <Link href="/create-habit">
            <Button data-testid="button-new-financial">
              <DollarSign className="w-4 h-4 mr-2" />
              New Financial Habit
            </Button>
          </Link>
        </div>

        {/* Key Metrics */}
        <div className="grid md:grid-cols-4 gap-4">
          <Card className="border-chart-2">
            <CardContent className="p-6 space-y-2">
              <PiggyBank className="w-5 h-5 text-chart-2" />
              <div className="text-3xl font-bold font-mono" data-testid="stat-total-saved">
                ${totalSaved.toFixed(2)}
              </div>
              <p className="text-sm text-muted-foreground">Total Saved</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 space-y-2">
              <Wallet className="w-5 h-5 text-chart-1" />
              <div className="text-3xl font-bold font-mono" data-testid="stat-monthly">
                ${monthlyTotal.toFixed(2)}
              </div>
              <p className="text-sm text-muted-foreground">Monthly Target</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 space-y-2">
              <TrendingUp className="w-5 h-5 text-chart-3" />
              <div className="text-3xl font-bold font-mono" data-testid="stat-yearly">
                ${yearlyTotal.toFixed(2)}
              </div>
              <p className="text-sm text-muted-foreground">Yearly Projection</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 space-y-2">
              <Target className="w-5 h-5 text-chart-4" />
              <div className="text-3xl font-bold font-mono">
                {financialHabits.length}
              </div>
              <p className="text-sm text-muted-foreground">Active Habits</p>
            </CardContent>
          </Card>
        </div>

        {/* Financial Habits List */}
        {financialHabits.length > 0 ? (
          <div className="space-y-4">
            <h2 className="text-2xl font-bold font-display">Your Financial Habits</h2>
            <div className="grid md:grid-cols-2 gap-4">
              {financialHabits.map(habit => {
                const saved = calculateSavings(habit);
                const target = habit.financialFrequency === 'daily' ? (habit.financialAmount || 0) / 100 * 30 :
                              habit.financialFrequency === 'weekly' ? (habit.financialAmount || 0) / 100 * 4 :
                              (habit.financialAmount || 0) / 100;
                const progress = (saved / target) * 100;

                return (
                  <Link key={habit.id} href={`/habit/${habit.id}`}>
                    <Card className="hover-elevate cursor-pointer">
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <CardTitle className="text-lg">{habit.name}</CardTitle>
                            <CardDescription className="text-sm mt-1">
                              ${((habit.financialAmount || 0) / 100).toFixed(2)} per {habit.financialFrequency?.replace('ly', '')}
                            </CardDescription>
                          </div>
                          <Badge className="bg-chart-2 text-white">
                            ${saved.toFixed(2)}
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div>
                          <div className="flex items-center justify-between text-sm mb-2">
                            <span className="text-muted-foreground">Monthly progress</span>
                            <span className="font-medium">{Math.min(progress, 100).toFixed(0)}%</span>
                          </div>
                          <Progress value={Math.min(progress, 100)} className="h-2" />
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Target: ${target.toFixed(2)}/month
                        </p>
                      </CardContent>
                    </Card>
                  </Link>
                );
              })}
            </div>
          </div>
        ) : (
          <Card className="p-12 text-center">
            <div className="flex flex-col items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-chart-2/10 flex items-center justify-center">
                <DollarSign className="w-8 h-8 text-chart-2" />
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-semibold font-display">No financial habits yet</h3>
                <p className="text-muted-foreground">
                  Start automating your wealth building with pay-yourself-first habits
                </p>
              </div>
              <Link href="/create-habit">
                <Button size="lg" data-testid="button-create-first-financial">
                  Create Financial Habit
                </Button>
              </Link>
            </div>
          </Card>
        )}

        {/* Compound Interest Projection */}
        {financialHabits.length > 0 && (
          <Card className="border-2 border-chart-2">
            <CardHeader>
              <div className="flex items-center gap-2">
                <TrendingUp className="w-6 h-6 text-chart-2" />
                <div>
                  <CardTitle>10-Year Compound Interest Projection</CardTitle>
                  <CardDescription>
                    Assuming 7% annual return on investments
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid md:grid-cols-3 gap-4 text-center">
                <div className="p-4 bg-chart-2/10 rounded-lg">
                  <div className="text-3xl font-bold font-mono text-chart-2">
                    ${projectionData[10].balance}
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">Total in 10 years</p>
                </div>
                <div className="p-4 bg-muted rounded-lg">
                  <div className="text-3xl font-bold font-mono">
                    ${projectionData[10].contributions}
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">Your contributions</p>
                </div>
                <div className="p-4 bg-chart-1/10 rounded-lg">
                  <div className="text-3xl font-bold font-mono text-chart-1">
                    ${(parseFloat(projectionData[10].balance) - parseFloat(projectionData[10].contributions)).toFixed(2)}
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">Interest earned</p>
                </div>
              </div>

              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={projectionData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis 
                    dataKey="year" 
                    className="text-xs"
                    label={{ value: 'Years', position: 'insideBottom', offset: -5 }}
                  />
                  <YAxis 
                    className="text-xs"
                    tickFormatter={(value) => `$${(value / 1000).toFixed(0)}k`}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px'
                    }}
                    formatter={(value: any) => [`$${parseFloat(value).toFixed(2)}`, '']}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="balance" 
                    stroke="hsl(var(--chart-2))" 
                    strokeWidth={3}
                    name="Total Balance"
                    dot={{ fill: 'hsl(var(--chart-2))' }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="contributions" 
                    stroke="hsl(var(--chart-1))" 
                    strokeWidth={2}
                    strokeDasharray="5 5"
                    name="Contributions"
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>

              <div className="p-4 bg-muted rounded-lg space-y-2">
                <p className="text-sm font-medium">The Power of Automation</p>
                <p className="text-sm text-muted-foreground">
                  By automating your savings through habit tracking, you remove willpower from the equation. 
                  Pay yourself first, invest consistently, and let compound interest work its magic over time.
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Financial Principles */}
        <Card>
          <CardHeader>
            <CardTitle>Financial Automation Principles</CardTitle>
            <CardDescription>
              Based on "The Automatic Millionaire" and proven wealth-building strategies
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <h3 className="font-semibold">1. Pay Yourself First</h3>
                <p className="text-sm text-muted-foreground">
                  Automate savings before spending on anything else
                </p>
              </div>
              <div className="space-y-2">
                <h3 className="font-semibold">2. Make It Automatic</h3>
                <p className="text-sm text-muted-foreground">
                  Set up recurring transfers so you never forget
                </p>
              </div>
              <div className="space-y-2">
                <h3 className="font-semibold">3. Start Small</h3>
                <p className="text-sm text-muted-foreground">
                  Even $5/day compounds to significant wealth over time
                </p>
              </div>
              <div className="space-y-2">
                <h3 className="font-semibold">4. Invest for Growth</h3>
                <p className="text-sm text-muted-foreground">
                  Put automated savings into investment accounts
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
