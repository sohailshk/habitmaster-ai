import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { BookOpen, Save } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

const DAILY_PROMPTS = [
  "What went well with your habits today?",
  "What challenged you today, and how did you overcome it?",
  "How did completing your habits make you feel?",
  "What identity shift did you notice in yourself today?",
  "Which habit was easiest today? Why?",
];

const WEEKLY_PROMPTS = [
  "Reviewing this week, what patterns do you notice in your habit completion?",
  "How has your identity evolved this week through your habits?",
  "What obstacles did you face, and what did you learn?",
  "Which habit surprised you the most this week?",
  "What will you adjust next week to improve consistency?",
];

export function ReflectionPrompt() {
  const { toast } = useToast();
  const [reflection, setReflection] = useState("");
  const [isWeekly] = useState(new Date().getDay() === 0); // Sunday

  const prompts = isWeekly ? WEEKLY_PROMPTS : DAILY_PROMPTS;
  const randomPrompt = prompts[Math.floor(Math.random() * prompts.length)];

  const saveReflectionMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/reflections", {
        content: reflection,
        type: isWeekly ? "weekly" : "daily",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/reflections"] });
      setReflection("");
      toast({
        title: "Reflection saved",
        description: "Your insights help reinforce your identity transformation",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to save reflection",
        variant: "destructive",
      });
    },
  });

  const handleSave = () => {
    if (!reflection.trim()) return;
    saveReflectionMutation.mutate();
  };

  return (
    <Card className="border-chart-3">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-chart-3" />
            <CardTitle>{isWeekly ? "Weekly" : "Daily"} Reflection</CardTitle>
          </div>
          <Badge variant="outline">{isWeekly ? "Week" : "Today"}</Badge>
        </div>
        <CardDescription className="text-base font-medium mt-2">
          {randomPrompt}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Textarea
          placeholder="Write your reflection here..."
          value={reflection}
          onChange={(e) => setReflection(e.target.value)}
          className="min-h-32"
          data-testid="input-reflection"
        />
        <p className="text-sm text-muted-foreground">
          Regular reflection strengthens your identity and helps you learn from your progress.
        </p>
        <Button
          onClick={handleSave}
          disabled={!reflection.trim() || saveReflectionMutation.isPending}
          data-testid="button-save-reflection"
        >
          <Save className="w-4 h-4 mr-2" />
          {saveReflectionMutation.isPending ? "Saving..." : "Save Reflection"}
        </Button>
      </CardContent>
    </Card>
  );
}
