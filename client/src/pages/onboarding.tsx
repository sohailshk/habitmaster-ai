import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Sparkles, Target, Zap } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function Onboarding() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [step, setStep] = useState(1);
  const [identityStatement, setIdentityStatement] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const totalSteps = 3;
  const progress = (step / totalSteps) * 100;

  const handleComplete = async () => {
    if (!identityStatement.trim()) {
      toast({
        title: "Identity statement required",
        description: "Please describe who you want to become",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await apiRequest("POST", "/api/identity", { statement: identityStatement });
      const newIdentity = await res.json();
      
      // Immediately update the cache so dashboard shows the new identity
      queryClient.setQueryData(["/api/identity"], newIdentity);
      queryClient.invalidateQueries({ queryKey: ["/api/identities"] });
      
      toast({
        title: "Welcome to HabitX-Prime!",
        description: "Your identity anchor has been set. Let's build some tiny habits!",
      });
      
      // Small delay to ensure UI updates before navigation
      await new Promise(resolve => setTimeout(resolve, 500));
      setLocation("/dashboard");
    } catch (error) {
      console.error("Onboarding error:", error);
      toast({
        title: "Error",
        description: "Failed to save identity. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-accent/5 flex items-center justify-center p-6">
      <div className="w-full max-w-2xl space-y-8">
        <div className="text-center space-y-4">
          <div className="flex items-center justify-center gap-3">
            <Sparkles className="w-10 h-10 text-primary" />
            <h1 className="text-5xl font-bold font-display bg-gradient-to-r from-primary to-chart-1 bg-clip-text text-transparent">
              HabitX-Prime
            </h1>
          </div>
          <p className="text-muted-foreground text-lg">
            Build tiny habits that compound into extraordinary results
          </p>
        </div>

        <Progress value={progress} className="h-2" data-testid="progress-onboarding" />

        <Card className="border-2">
          <CardHeader className="space-y-1">
            <CardTitle className="text-2xl font-display">
              {step === 1 && "Welcome to Your Transformation"}
              {step === 2 && "The Power of Identity"}
              {step === 3 && "Define Your Identity"}
            </CardTitle>
            <CardDescription>
              {step === 1 && "HabitX-Prime uses proven behavioral science to help you build lasting habits"}
              {step === 2 && "The most powerful way to change behavior is to focus on who you wish to become"}
              {step === 3 && "Who do you want to become? Define your identity anchor"}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {step === 1 && (
              <div className="space-y-4">
                <div className="grid md:grid-cols-3 gap-4">
                  <div className="p-4 bg-card rounded-lg border space-y-2">
                    <Zap className="w-8 h-8 text-chart-1" />
                    <h3 className="font-semibold">Tiny Habits</h3>
                    <p className="text-sm text-muted-foreground">
                      Start ridiculously small to build momentum
                    </p>
                  </div>
                  <div className="p-4 bg-card rounded-lg border space-y-2">
                    <Target className="w-8 h-8 text-chart-2" />
                    <h3 className="font-semibold">Habit Stacking</h3>
                    <p className="text-sm text-muted-foreground">
                      Chain new habits to existing routines
                    </p>
                  </div>
                  <div className="p-4 bg-card rounded-lg border space-y-2">
                    <Sparkles className="w-8 h-8 text-chart-3" />
                    <h3 className="font-semibold">AI Coaching</h3>
                    <p className="text-sm text-muted-foreground">
                      Personalized insights based on your patterns
                    </p>
                  </div>
                </div>
                <Button 
                  onClick={() => setStep(2)} 
                  className="w-full" 
                  size="lg"
                  data-testid="button-next-step"
                >
                  Get Started
                </Button>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <div className="p-6 bg-gradient-to-r from-primary/10 to-chart-1/10 rounded-lg space-y-3">
                  <p className="text-lg font-medium">
                    "Every action you take is a vote for the type of person you wish to become."
                  </p>
                  <p className="text-sm text-muted-foreground">— James Clear, Atomic Habits</p>
                </div>
                <p className="text-muted-foreground">
                  Instead of focusing on goals, focus on identity. When you become the type of person who 
                  exercises regularly, going to the gym becomes natural. When you become a reader, 
                  reading becomes automatic.
                </p>
                <Button 
                  onClick={() => setStep(3)} 
                  className="w-full" 
                  size="lg"
                  data-testid="button-next-step"
                >
                  Define My Identity
                </Button>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="identity" className="text-base">Your Identity Statement</Label>
                  <div className="relative">
                    <Textarea
                      id="identity"
                      placeholder="I am someone who takes care of their health and exercises daily..."
                      value={identityStatement}
                      onChange={(e) => setIdentityStatement(e.target.value)}
                      className="min-h-32 text-base"
                      data-testid="input-identity"
                    />
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Start with "I am someone who..." or "I am a person who..."
                  </p>
                </div>

                <div className="space-y-2">
                  <p className="text-sm font-medium">Examples:</p>
                  <div className="space-y-2">
                    {[
                      "I am someone who prioritizes their health and wellness",
                      "I am a person who reads and learns continuously",
                      "I am someone who manages money wisely and invests in my future",
                    ].map((example, i) => (
                      <button
                        key={i}
                        onClick={() => setIdentityStatement(example)}
                        className="w-full text-left p-3 rounded-lg border hover-elevate active-elevate-2 text-sm"
                        data-testid={`button-example-${i}`}
                      >
                        {example}
                      </button>
                    ))}
                  </div>
                </div>

                <Button 
                  onClick={handleComplete} 
                  className="w-full" 
                  size="lg"
                  disabled={isSubmitting || !identityStatement.trim()}
                  data-testid="button-complete-onboarding"
                >
                  {isSubmitting ? "Setting up..." : "Complete Setup"}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
