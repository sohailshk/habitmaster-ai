import { AppHeader } from "@/components/app-header";
import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import { EnvironmentFriction } from "@/components/environment-friction";
import { 
  ArrowLeft, Zap, Link as LinkIcon, Clock, MapPin, 
  Activity, DollarSign, Brain, Target 
} from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import type { Habit } from "@shared/schema";

export default function CreateHabit() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form state
  const [name, setName] = useState("");
  const [tinyVersion, setTinyVersion] = useState("");
  const [fullVersion, setFullVersion] = useState("");
  const [category, setCategory] = useState("health");
  const [difficulty, setDifficulty] = useState([1]);
  const [cueType, setCueType] = useState("time");
  const [cueTime, setCueTime] = useState("07:00");
  const [cueLocation, setCueLocation] = useState("");
  const [cueAction, setCueAction] = useState("");
  const [routine, setRoutine] = useState("");
  const [reward, setReward] = useState("");
  const [ifThenPlan, setIfThenPlan] = useState("");
  const [stackAfter, setStackAfter] = useState<string>("none");
  const [isFinancial, setIsFinancial] = useState(false);
  const [financialAmount, setFinancialAmount] = useState("");
  const [financialFrequency, setFinancialFrequency] = useState("daily");
  const [makeEasier, setMakeEasier] = useState("");
  const [makeHarder, setMakeHarder] = useState("");

  const { data: existingHabits } = useQuery<Habit[]>({
    queryKey: ["/api/habits"],
  });

  const totalSteps = 6;
  const progress = (step / totalSteps) * 100;

  const handleSubmit = async () => {
    if (!name || !tinyVersion || !fullVersion || !routine || !reward) {
      toast({
        title: "Missing information",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const cueDetails = 
        cueType === 'time' ? { time: cueTime } :
        cueType === 'location' ? { location: cueLocation } :
        cueType === 'after_action' ? { action: cueAction } :
        {};

      await apiRequest("POST", "/api/habits", {
        name,
        tinyVersion,
        fullVersion,
        currentLevel: 1,
        cueType,
        cueDetails,
        routine,
        reward,
        ifThenPlan,
        stackedAfterHabitId: stackAfter && stackAfter !== "none" ? stackAfter : null,
        category,
        difficulty: difficulty[0],
        isFinancial,
        financialAmount: isFinancial ? Math.round(parseFloat(financialAmount) * 100) : null,
        financialFrequency: isFinancial ? financialFrequency : null,
        makeEasier: makeEasier || null,
        makeHarder: makeHarder || null,
        isActive: true,
      });

      await queryClient.invalidateQueries({ queryKey: ["/api/habits"] });

      toast({
        title: "Habit created!",
        description: `${name} has been added. Start tiny and build momentum!`,
      });

      setLocation("/dashboard");
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create habit. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto p-6 space-y-6">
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
            <h1 className="text-3xl font-bold font-display">Create a Tiny Habit</h1>
            <p className="text-muted-foreground">
              Step {step} of {totalSteps}: Build your habit foundation
            </p>
          </div>
        </div>

        <Progress value={progress} className="h-2" data-testid="progress-create" />

        {/* Step 1: Basic Info & Tiny Version */}
        {step === 1 && (
          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <Zap className="w-6 h-6 text-chart-1" />
                <div>
                  <CardTitle>Start Ridiculously Small</CardTitle>
                  <CardDescription>
                    The key to building lasting habits is to start so small it's almost laughable
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="name">Habit Name</Label>
                <Input
                  id="name"
                  placeholder="Morning exercise"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  data-testid="input-habit-name"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger data-testid="select-category">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="health">Health & Wellness</SelectItem>
                    <SelectItem value="productivity">Productivity</SelectItem>
                    <SelectItem value="fitness">Fitness</SelectItem>
                    <SelectItem value="learning">Learning</SelectItem>
                    <SelectItem value="financial">Financial</SelectItem>
                    <SelectItem value="mindfulness">Mindfulness</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Separator />

              <div className="p-4 bg-chart-1/10 rounded-lg space-y-3">
                <div className="flex items-center gap-2">
                  <Zap className="w-5 h-5 text-chart-1" />
                  <h3 className="font-semibold">Tiny Version (Start Here!)</h3>
                  <Badge variant="secondary">Recommended</Badge>
                </div>
                <Textarea
                  placeholder="Just put on my workout shoes"
                  value={tinyVersion}
                  onChange={(e) => setTinyVersion(e.target.value)}
                  className="bg-background"
                  data-testid="input-tiny-version"
                />
                <p className="text-sm text-muted-foreground">
                  So easy you can't say no. Examples: "Do 1 pushup", "Read 1 page", "Meditate for 1 minute"
                </p>
              </div>

              <div className="space-y-2">
                <Label>Full Version (Future Goal)</Label>
                <Textarea
                  placeholder="30-minute workout at the gym"
                  value={fullVersion}
                  onChange={(e) => setFullVersion(e.target.value)}
                  data-testid="input-full-version"
                />
                <p className="text-sm text-muted-foreground">
                  The eventual habit you're building towards
                </p>
              </div>

              <Button onClick={() => setStep(2)} className="w-full" size="lg" data-testid="button-next">
                Continue to Cue Design
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Step 2: Cue & Trigger Design */}
        {step === 2 && (
          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <Target className="w-6 h-6 text-chart-2" />
                <div>
                  <CardTitle>Design Your Cue</CardTitle>
                  <CardDescription>
                    A clear trigger makes your habit automatic
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <Label>Cue Type</Label>
                <div className="grid md:grid-cols-3 gap-3">
                  <button
                    onClick={() => setCueType('time')}
                    className={`p-4 rounded-lg border-2 transition-all space-y-2 ${
                      cueType === 'time' 
                        ? 'border-primary bg-primary/5' 
                        : 'border-border hover-elevate'
                    }`}
                    data-testid="button-cue-time"
                  >
                    <Clock className="w-6 h-6 text-primary" />
                    <div className="text-sm font-medium">Time-based</div>
                    <div className="text-xs text-muted-foreground">At a specific time</div>
                  </button>

                  <button
                    onClick={() => setCueType('location')}
                    className={`p-4 rounded-lg border-2 transition-all space-y-2 ${
                      cueType === 'location' 
                        ? 'border-primary bg-primary/5' 
                        : 'border-border hover-elevate'
                    }`}
                    data-testid="button-cue-location"
                  >
                    <MapPin className="w-6 h-6 text-chart-2" />
                    <div className="text-sm font-medium">Location</div>
                    <div className="text-xs text-muted-foreground">When you arrive</div>
                  </button>

                  <button
                    onClick={() => setCueType('after_action')}
                    className={`p-4 rounded-lg border-2 transition-all space-y-2 ${
                      cueType === 'after_action' 
                        ? 'border-primary bg-primary/5' 
                        : 'border-border hover-elevate'
                    }`}
                    data-testid="button-cue-action"
                  >
                    <Activity className="w-6 h-6 text-chart-3" />
                    <div className="text-sm font-medium">After Action</div>
                    <div className="text-xs text-muted-foreground">After existing habit</div>
                  </button>
                </div>
              </div>

              {cueType === 'time' && (
                <div className="space-y-2">
                  <Label htmlFor="cue-time">What time?</Label>
                  <Input
                    id="cue-time"
                    type="time"
                    value={cueTime}
                    onChange={(e) => setCueTime(e.target.value)}
                    data-testid="input-cue-time"
                  />
                </div>
              )}

              {cueType === 'location' && (
                <div className="space-y-2">
                  <Label htmlFor="cue-location">Where?</Label>
                  <Input
                    id="cue-location"
                    placeholder="At the gym, In the kitchen, etc."
                    value={cueLocation}
                    onChange={(e) => setCueLocation(e.target.value)}
                    data-testid="input-cue-location"
                  />
                </div>
              )}

              {cueType === 'after_action' && (
                <div className="space-y-2">
                  <Label htmlFor="cue-action">After which action?</Label>
                  <Input
                    id="cue-action"
                    placeholder="After I pour my morning coffee, After I brush my teeth, etc."
                    value={cueAction}
                    onChange={(e) => setCueAction(e.target.value)}
                    data-testid="input-cue-action"
                  />
                </div>
              )}

              <Separator />

              {/* If-Then Plan */}
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Brain className="w-5 h-5 text-primary" />
                  <Label htmlFor="if-then">Implementation Intention (If-Then Plan)</Label>
                </div>
                <Textarea
                  id="if-then"
                  placeholder="If it's 7:00 AM, then I will put on my workout shoes"
                  value={ifThenPlan}
                  onChange={(e) => setIfThenPlan(e.target.value)}
                  data-testid="input-if-then"
                />
                <p className="text-sm text-muted-foreground">
                  Format: "If [trigger], then I will [action]"
                </p>
              </div>

              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setStep(1)} className="flex-1">
                  Back
                </Button>
                <Button onClick={() => setStep(3)} className="flex-1" data-testid="button-next">
                  Continue
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 3: Habit Loop & Stacking */}
        {step === 3 && (
          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <LinkIcon className="w-6 h-6 text-chart-3" />
                <div>
                  <CardTitle>Complete the Habit Loop</CardTitle>
                  <CardDescription>
                    Cue → Routine → Reward creates lasting behavioral change
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="routine">Routine (The Behavior)</Label>
                <Textarea
                  id="routine"
                  placeholder="Put on workout shoes and do 1 pushup"
                  value={routine}
                  onChange={(e) => setRoutine(e.target.value)}
                  data-testid="input-routine"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="reward">Reward (Positive Reinforcement)</Label>
                <Textarea
                  id="reward"
                  placeholder="Feel proud and check it off my list"
                  value={reward}
                  onChange={(e) => setReward(e.target.value)}
                  data-testid="input-reward"
                />
                <p className="text-sm text-muted-foreground">
                  The immediate good feeling or benefit you get
                </p>
              </div>

              <Separator />

              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <LinkIcon className="w-5 h-5 text-chart-3" />
                  <Label>Habit Stacking (Optional)</Label>
                </div>
                <p className="text-sm text-muted-foreground">
                  Attach this new habit to an existing one for better consistency
                </p>
                <Select value={stackAfter} onValueChange={setStackAfter}>
                  <SelectTrigger data-testid="select-stack-after">
                    <SelectValue placeholder="Choose an existing habit..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">None - Don't stack</SelectItem>
                    {existingHabits?.map((habit) => (
                      <SelectItem key={habit.id} value={habit.id}>
                        After: {habit.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setStep(2)} className="flex-1">
                  Back
                </Button>
                <Button onClick={() => setStep(4)} className="flex-1" data-testid="button-next">
                  Continue
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 4: Difficulty & Financial */}
        {step === 4 && (
          <Card>
            <CardHeader>
              <CardTitle>Difficulty & Special Features</CardTitle>
              <CardDescription>
                Set the initial difficulty and configure special options
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <Label>Initial Difficulty: Level {difficulty[0]}</Label>
                <Slider
                  value={difficulty}
                  onValueChange={setDifficulty}
                  min={1}
                  max={5}
                  step={1}
                  className="w-full"
                  data-testid="slider-difficulty"
                />
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>Very Easy</span>
                  <span>Challenging</span>
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <DollarSign className="w-5 h-5 text-chart-2" />
                      <Label htmlFor="is-financial">Financial Habit</Label>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Track savings, investments, or automated transfers
                    </p>
                  </div>
                  <Switch
                    id="is-financial"
                    checked={isFinancial}
                    onCheckedChange={setIsFinancial}
                    data-testid="switch-financial"
                  />
                </div>

                {isFinancial && (
                  <div className="space-y-4 p-4 bg-chart-2/10 rounded-lg">
                    <div className="space-y-2">
                      <Label htmlFor="financial-amount">Amount ($)</Label>
                      <Input
                        id="financial-amount"
                        type="number"
                        placeholder="10.00"
                        value={financialAmount}
                        onChange={(e) => setFinancialAmount(e.target.value)}
                        data-testid="input-financial-amount"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Frequency</Label>
                      <Select value={financialFrequency} onValueChange={setFinancialFrequency}>
                        <SelectTrigger data-testid="select-financial-frequency">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="daily">Daily</SelectItem>
                          <SelectItem value="weekly">Weekly</SelectItem>
                          <SelectItem value="monthly">Monthly</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setStep(3)} className="flex-1">
                  Back
                </Button>
                <Button onClick={() => setStep(5)} className="flex-1" data-testid="button-next">
                  Continue
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 5: Environment Design */}
        {step === 5 && (
          <div className="space-y-6">
            <EnvironmentFriction
              makeEasier={makeEasier}
              makeHarder={makeHarder}
              onMakeEasierChange={setMakeEasier}
              onMakeHarderChange={setMakeHarder}
            />
            
            <Card>
              <CardContent className="pt-6">
                <div className="flex gap-2">
                  <Button variant="outline" onClick={() => setStep(4)} className="flex-1">
                    Back
                  </Button>
                  <Button onClick={() => setStep(6)} className="flex-1" data-testid="button-next">
                    Review
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Step 6: Review & Create */}
        {step === 6 && (
          <Card>
            <CardHeader>
              <CardTitle>Review Your Habit</CardTitle>
              <CardDescription>
                Make sure everything looks good before creating
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-muted-foreground">Habit Name</p>
                  <p className="font-semibold text-lg">{name}</p>
                </div>
                
                <Separator />

                <div>
                  <p className="text-sm text-muted-foreground">Tiny Version (Starting Point)</p>
                  <p className="font-medium">{tinyVersion}</p>
                </div>

                <div>
                  <p className="text-sm text-muted-foreground">Full Version (Goal)</p>
                  <p className="font-medium">{fullVersion}</p>
                </div>

                <Separator />

                <div>
                  <p className="text-sm text-muted-foreground">Cue</p>
                  <p className="font-medium">
                    {cueType === 'time' && `Daily at ${cueTime}`}
                    {cueType === 'location' && `When at ${cueLocation}`}
                    {cueType === 'after_action' && `After ${cueAction}`}
                  </p>
                </div>

                {ifThenPlan && (
                  <div>
                    <p className="text-sm text-muted-foreground">If-Then Plan</p>
                    <p className="font-medium italic">{ifThenPlan}</p>
                  </div>
                )}

                <Separator />

                <div className="flex gap-4">
                  <div className="flex-1">
                    <p className="text-sm text-muted-foreground">Category</p>
                    <Badge>{category}</Badge>
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-muted-foreground">Difficulty</p>
                    <Badge variant="outline">Level {difficulty[0]}</Badge>
                  </div>
                </div>

                {isFinancial && (
                  <div className="p-4 bg-chart-2/10 rounded-lg">
                    <p className="text-sm text-muted-foreground mb-1">Financial Automation</p>
                    <p className="font-semibold">
                      ${financialAmount} {financialFrequency}
                    </p>
                  </div>
                )}
              </div>

              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setStep(5)} className="flex-1">
                  Back
                </Button>
                <Button 
                  onClick={handleSubmit} 
                  className="flex-1" 
                  disabled={isSubmitting}
                  data-testid="button-create-habit"
                >
                  {isSubmitting ? "Creating..." : "Create Habit"}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
