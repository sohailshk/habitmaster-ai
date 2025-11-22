import { useQuery } from "@tanstack/react-query";
import { AppHeader } from "@/components/app-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Zap, Link as LinkIcon, AlertCircle } from "lucide-react";
import type { Habit, HabitCompletion } from "@shared/schema";

export default function HabitSynergy() {
  const { data: habits } = useQuery<Habit[]>({ queryKey: ["/api/habits"] });
  const { data: completions } = useQuery<HabitCompletion[]>({ queryKey: ["/api/completions"] });

  const calculateSynergy = (habit1: Habit, habit2: Habit) => {
    if (!completions) return 0;

    const h1Completions = completions.filter(c => c.habitId === habit1.id);
    const h2Completions = completions.filter(c => c.habitId === habit2.id);

    if (h1Completions.length < 3 || h2Completions.length < 3) return 0;

    let sameDay = 0;
    h1Completions.forEach(c1 => {
      const date1 = new Date(c1.completedAt).toDateString();
      h2Completions.forEach(c2 => {
        if (new Date(c2.completedAt).toDateString() === date1) {
          sameDay++;
        }
      });
    });

    const synergy = Math.round((sameDay / Math.max(h1Completions.length, h2Completions.length)) * 100);
    return synergy;
  };

  const getSynergyPairs = () => {
    if (!habits || habits.length < 2) return [];

    const pairs: Array<{
      habit1: Habit;
      habit2: Habit;
      synergy: number;
      recommendation: string;
    }> = [];

    for (let i = 0; i < habits.length; i++) {
      for (let j = i + 1; j < habits.length; j++) {
        const synergy = calculateSynergy(habits[i], habits[j]);
        const recommended = shouldStack(habits[i], habits[j]);

        if (synergy > 0 || recommended) {
          pairs.push({
            habit1: habits[i],
            habit2: habits[j],
            synergy: synergy,
            recommendation: recommended
              ? `${habits[i].name} + ${habits[j].name} work well together!`
              : `Often done together (${synergy}% of the time)`,
          });
        }
      }
    }

    return pairs.sort((a, b) => b.synergy - a.synergy);
  };

  const shouldStack = (habit1: Habit, habit2: Habit) => {
    // Habits with same cue time are good stack candidates
    if (
      habit1.cueType === 'time' &&
      habit2.cueType === 'time' &&
      (habit1.cueDetails as any).time === (habit2.cueDetails as any).time
    ) {
      return true;
    }

    // Habits with complementary categories
    const complementary = [
      ['health', 'productivity'],
      ['fitness', 'health'],
      ['learning', 'productivity'],
      ['mindfulness', 'health'],
    ];

    return complementary.some(([cat1, cat2]) =>
      (habit1.category === cat1 && habit2.category === cat2) ||
      (habit1.category === cat2 && habit2.category === cat1)
    );
  };

  const synergyPairs = getSynergyPairs();

  const getCategory = (habit: Habit) => {
    const icons: Record<string, string> = {
      health: '❤️',
      fitness: '💪',
      learning: '📚',
      productivity: '⚡',
      mindfulness: '🧘',
      financial: '💰',
    };
    return icons[habit.category] || '✨';
  };

  return (
    <div className="min-h-screen bg-background">
      <AppHeader />
      <div className="max-w-6xl mx-auto p-6 space-y-6">
        <div className="space-y-2">
          <h1 className="text-4xl md:text-5xl font-bold font-display">Habit Synergy</h1>
          <p className="text-lg text-muted-foreground">
            Discover which habits work best together for compound results
          </p>
        </div>

        <Card className="border-primary/20 bg-primary/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="w-5 h-5" />
              Why Habit Synergy Matters
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm">
              Stacking related habits together creates compound effects. For example, meditating before exercise improves focus, or reviewing finances after saving creates accountability. This page shows which of your habits naturally pair well together.
            </p>
          </CardContent>
        </Card>

        <div className="grid gap-4">
          {synergyPairs.length > 0 ? (
            synergyPairs.map((pair, idx) => (
              <Card key={idx} className="hover-elevate">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <span className="text-2xl">{getCategory(pair.habit1)}</span>
                        <LinkIcon className="w-4 h-4 text-primary/50" />
                        <span className="text-2xl">{getCategory(pair.habit2)}</span>
                      </div>
                      <CardTitle className="text-lg">
                        {pair.habit1.name} + {pair.habit2.name}
                      </CardTitle>
                      <CardDescription className="mt-1">
                        {pair.recommendation}
                      </CardDescription>
                    </div>
                    {pair.synergy > 0 && (
                      <Badge className="bg-chart-2">
                        {pair.synergy}% Match
                      </Badge>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <p className="text-sm font-medium text-muted-foreground">First Habit</p>
                      <div className="bg-muted/30 dark:bg-muted/20 rounded-md p-3">
                        <p className="font-medium text-sm">{pair.habit1.name}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {pair.habit1.cueType === 'time' 
                            ? `Daily at ${(pair.habit1.cueDetails as any).time}`
                            : `After ${(pair.habit1.cueDetails as any).action || pair.habit1.cueType}`}
                        </p>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <p className="text-sm font-medium text-muted-foreground">Second Habit</p>
                      <div className="bg-muted/30 dark:bg-muted/20 rounded-md p-3">
                        <p className="font-medium text-sm">{pair.habit2.name}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {pair.habit2.cueType === 'time'
                            ? `Daily at ${(pair.habit2.cueDetails as any).time}`
                            : `After ${(pair.habit2.cueDetails as any).action || pair.habit2.cueType}`}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-chart-2/10 border border-chart-2/20 rounded-md p-3">
                    <p className="text-sm font-medium text-chart-2">💡 Pro Tip</p>
                    <p className="text-sm text-muted-foreground mt-1">
                      Stack {pair.habit1.name} right before {pair.habit2.name} to build momentum and make both habits easier to maintain.
                    </p>
                  </div>

                  <Link href="/create-habit">
                    <Button variant="outline" size="sm" className="w-full">
                      <Zap className="w-4 h-4 mr-2" />
                      Stack These Habits
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))
          ) : (
            <Card className="p-12 text-center">
              <AlertCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">Create more habits to see synergy opportunities!</p>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
