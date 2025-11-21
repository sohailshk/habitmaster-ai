import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Lock, Trophy } from "lucide-react";

const DEFAULT_ACHIEVEMENTS = [
  {
    id: "ach-1",
    name: "First Step",
    description: "Create your first habit",
    icon: "🌱",
    requirement: "Create 1 habit",
  },
  {
    id: "ach-2",
    name: "Week Warrior",
    description: "Maintain a 7-day streak on any habit",
    icon: "🔥",
    requirement: "7-day streak",
  },
  {
    id: "ach-3",
    name: "Month Master",
    description: "Maintain a 30-day streak on any habit",
    icon: "⭐",
    requirement: "30-day streak",
  },
  {
    id: "ach-4",
    name: "Century Club",
    description: "Achieve a 100-day streak",
    icon: "🏆",
    requirement: "100-day streak",
  },
  {
    id: "ach-5",
    name: "Stacker",
    description: "Create a habit stack (chain 3+ habits together)",
    icon: "🔗",
    requirement: "Create habit stack",
  },
  {
    id: "ach-6",
    name: "Level Up Pro",
    description: "Upgrade any habit to level 3 (full version)",
    icon: "⬆️",
    requirement: "Level 3 habit",
  },
  {
    id: "ach-7",
    name: "Financial Freedom",
    description: "Save $100+ through financial habits",
    icon: "💰",
    requirement: "Save $100",
  },
  {
    id: "ach-8",
    name: "Reflection Master",
    description: "Write 50 daily reflections",
    icon: "📖",
    requirement: "50 reflections",
  },
];

export default function Achievements() {
  const [, setLocation] = useLocation();

  const { data: achievements = DEFAULT_ACHIEVEMENTS } = useQuery({
    queryKey: ["/api/achievements"],
  });

  // Mock unlocked achievements for demo
  const unlockedIds = ["ach-1", "ach-2"];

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
          <div>
            <h1 className="text-3xl font-bold font-display">Achievements</h1>
            <p className="text-muted-foreground">
              Unlock badges by reaching habit milestones
            </p>
          </div>
        </div>

        <Card className="bg-gradient-to-r from-primary/10 to-chart-1/10">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Achievements Unlocked</p>
                <p className="text-3xl font-bold">
                  {unlockedIds.length} / {achievements.length}
                </p>
              </div>
              <Trophy className="w-12 h-12 text-chart-1" />
            </div>
          </CardContent>
        </Card>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
          {achievements.map((achievement) => {
            const isUnlocked = unlockedIds.includes(achievement.id);
            return (
              <Card
                key={achievement.id}
                className={`transition-all ${
                  isUnlocked ? "border-primary" : "opacity-50"
                }`}
                data-testid={`card-achievement-${achievement.id}`}
              >
                <CardHeader className="text-center space-y-2">
                  <div className="text-4xl">{achievement.icon}</div>
                  {!isUnlocked && <Lock className="w-5 h-5 mx-auto text-muted-foreground" />}
                </CardHeader>
                <CardContent className="space-y-2 text-center">
                  <CardTitle className="text-base">{achievement.name}</CardTitle>
                  <CardDescription>{achievement.description}</CardDescription>
                  <Badge variant={isUnlocked ? "default" : "outline"} className="mx-auto">
                    {achievement.requirement}
                  </Badge>
                  {isUnlocked && (
                    <p className="text-xs text-green-600 font-semibold">Unlocked!</p>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
