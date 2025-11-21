import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Trophy, Zap, Flame, Award, Star } from "lucide-react";

interface CelebrationProps {
  streak: number;
  completionCount: number;
}

export function Celebration({ streak, completionCount }: CelebrationProps) {
  const [show, setShow] = useState(false);
  const [message, setMessage] = useState("");
  const [icon, setIcon] = useState<React.ReactNode>(null);

  useEffect(() => {
    let celebrationMessage = "";
    let celebrationIcon = <Trophy className="w-16 h-16 text-chart-1" />;

    if (streak === 7) {
      celebrationMessage = "7 Day Streak! You're building momentum!";
      celebrationIcon = <Flame className="w-16 h-16 text-chart-4" />;
    } else if (streak === 30) {
      celebrationMessage = "30 Days Strong! Habits are forming!";
      celebrationIcon = <Award className="w-16 h-16 text-chart-2" />;
    } else if (streak === 100) {
      celebrationMessage = "100 Day Milestone! You're unstoppable!";
      celebrationIcon = <Star className="w-16 h-16 text-chart-1" />;
    } else if (completionCount % 10 === 0 && completionCount > 0) {
      celebrationMessage = `${completionCount} Completions! Every action is a vote for your identity!`;
      celebrationIcon = <Zap className="w-16 h-16 text-chart-3" />;
    }

    if (celebrationMessage) {
      setMessage(celebrationMessage);
      setIcon(celebrationIcon);
      setShow(true);
      setTimeout(() => setShow(false), 5000);
    }
  }, [streak, completionCount]);

  if (!show) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none">
      <Card className="pointer-events-auto animate-in zoom-in-95 duration-300 border-2 border-primary shadow-2xl max-w-md">
        <CardContent className="p-8 text-center space-y-4">
          <div className="flex justify-center animate-bounce">
            {icon}
          </div>
          <h2 className="text-2xl font-bold font-display">{message}</h2>
          <p className="text-muted-foreground">
            You're becoming the person you want to be, one habit at a time.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
