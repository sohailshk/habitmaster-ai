import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { AppHeader } from "@/components/app-header";
import { Brain, Sparkles, TrendingUp, Target, Zap, Send, ArrowLeft } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Habit, HabitCompletion, AiCoachingSession } from "@shared/schema";

export default function AICoach() {
  const { toast } = useToast();
  const [question, setQuestion] = useState("");

  const { data: habits } = useQuery<Habit[]>({
    queryKey: ["/api/habits"],
  });

  const { data: completions } = useQuery<HabitCompletion[]>({
    queryKey: ["/api/completions"],
  });

  const { data: sessions } = useQuery<AiCoachingSession[]>({
    queryKey: ["/api/ai/sessions"],
  });

  const askCoachMutation = useMutation({
    mutationFn: async (prompt: string) => {
      return apiRequest("POST", "/api/ai/coach", {
        prompt,
        habitIds: habits?.map(h => h.id) || [],
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/ai/sessions"] });
      setQuestion("");
      toast({
        title: "Coach responded",
        description: "Your personalized insights are ready",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to get coaching. Please try again.",
        variant: "destructive",
      });
    },
  });

  const quickQuestions = [
    {
      icon: Target,
      label: "Optimize my routine",
      prompt: "Analyze my current habits and suggest how I can optimize my daily routine for maximum effectiveness.",
    },
    {
      icon: TrendingUp,
      label: "Improve consistency",
      prompt: "I'm struggling with consistency. What specific strategies can I use to maintain my habits?",
    },
    {
      icon: Zap,
      label: "Stack my habits",
      prompt: "Suggest the best way to stack my existing habits together for compound benefits.",
    },
    {
      icon: Brain,
      label: "Overcome obstacles",
      prompt: "What are common obstacles I might face with my habits and how can I prepare for them?",
    },
  ];

  const handleAsk = async (customPrompt?: string) => {
    const promptToUse = customPrompt || question;
    if (!promptToUse.trim()) return;
    
    askCoachMutation.mutate(promptToUse);
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-5xl mx-auto p-6 space-y-8">
        <div className="flex items-center gap-4">
          <Link href="/dashboard">
            <Button variant="ghost" size="icon" data-testid="button-back">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div className="flex-1">
            <div className="flex items-center gap-3">
              <Brain className="w-8 h-8 text-primary" />
              <h1 className="text-3xl font-bold font-display">AI Habit Coach</h1>
            </div>
            <p className="text-muted-foreground mt-1">
              Personalized insights based on behavioral science and your habit patterns
            </p>
          </div>
        </div>

        {/* Quick Actions */}
        <Card className="border-2 border-primary/20 bg-gradient-to-br from-primary/5 to-background">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primary" />
              <CardTitle>Quick Insights</CardTitle>
            </div>
            <CardDescription>
              Get instant coaching on common habit challenges
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-3">
              {quickQuestions.map((q, i) => (
                <button
                  key={i}
                  onClick={() => handleAsk(q.prompt)}
                  disabled={askCoachMutation.isPending}
                  className="flex items-center gap-3 p-4 rounded-lg border hover-elevate active-elevate-2 text-left"
                  data-testid={`button-quick-${i}`}
                >
                  <q.icon className="w-5 h-5 text-primary shrink-0" />
                  <span className="text-sm font-medium">{q.label}</span>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Ask Custom Question */}
        <Card>
          <CardHeader>
            <CardTitle>Ask Your Coach</CardTitle>
            <CardDescription>
              Get personalized advice based on your habits and progress
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              placeholder="What would you like to know about building better habits?"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              className="min-h-32"
              disabled={askCoachMutation.isPending}
              data-testid="input-question"
            />
            <Button
              onClick={() => handleAsk()}
              disabled={askCoachMutation.isPending || !question.trim()}
              className="w-full"
              size="lg"
              data-testid="button-ask"
            >
              {askCoachMutation.isPending ? (
                <>
                  <Brain className="w-4 h-4 mr-2 animate-pulse" />
                  Analyzing your habits...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4 mr-2" />
                  Ask Coach
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Coaching History */}
        {sessions && sessions.length > 0 && (
          <div className="space-y-4">
            <h2 className="text-2xl font-bold font-display">Coaching History</h2>
            {sessions.map((session, i) => (
              <Card key={session.id}>
                <CardHeader className="pb-3">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                      <Brain className="w-4 h-4 text-primary" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-muted-foreground">Your Question</p>
                      <p className="mt-1">{session.prompt}</p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-chart-1/10 flex items-center justify-center shrink-0">
                      <Sparkles className="w-4 h-4 text-chart-1" />
                    </div>
                    <div className="flex-1 space-y-2">
                      <p className="text-sm font-medium text-muted-foreground">Coach's Insights</p>
                      <div 
                        className="prose prose-sm max-w-none dark:prose-invert"
                        data-testid={`response-${i}`}
                      >
                        {session.response.split('\n').map((paragraph, j) => (
                          paragraph.trim() && <p key={j} className="mb-2">{paragraph}</p>
                        ))}
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {new Date(session.createdAt).toLocaleDateString()} at{' '}
                        {new Date(session.createdAt).toLocaleTimeString()}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* HabitX-Prime Framework */}
        <Card>
          <CardHeader>
            <CardTitle>HabitX-Prime Framework</CardTitle>
            <CardDescription>
              The behavioral science principles powering your coaching
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <h3 className="font-semibold">Identity-Based Habits</h3>
                <p className="text-sm text-muted-foreground">
                  Focus on who you want to become, not what you want to achieve
                </p>
              </div>
              <div className="space-y-2">
                <h3 className="font-semibold">Tiny Habits Method</h3>
                <p className="text-sm text-muted-foreground">
                  Start ridiculously small to build lasting momentum
                </p>
              </div>
              <div className="space-y-2">
                <h3 className="font-semibold">Habit Stacking</h3>
                <p className="text-sm text-muted-foreground">
                  Link new behaviors to existing routines
                </p>
              </div>
              <div className="space-y-2">
                <h3 className="font-semibold">Implementation Intentions</h3>
                <p className="text-sm text-muted-foreground">
                  Use If-Then plans to automate behavior
                </p>
              </div>
              <div className="space-y-2">
                <h3 className="font-semibold">Compound Effect</h3>
                <p className="text-sm text-muted-foreground">
                  Small improvements compound into extraordinary results
                </p>
              </div>
              <div className="space-y-2">
                <h3 className="font-semibold">Relapse Recovery</h3>
                <p className="text-sm text-muted-foreground">
                  Shame-free strategies to bounce back quickly
                </p>
              </div>
            </div>

            <Separator />

            <div className="p-4 bg-muted rounded-lg">
              <p className="text-sm font-medium mb-2">Generated by HabitX-Prime</p>
              <p className="text-sm text-muted-foreground">
                All coaching insights are powered by OpenAI and grounded in proven behavioral science 
                from Atomic Habits, Tiny Habits, The Power of Habit, and The Compound Effect.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
