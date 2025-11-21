import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Lightbulb, Ban } from "lucide-react";

interface EnvironmentFrictionProps {
  onMakeEasierChange: (value: string) => void;
  onMakeHarderChange: (value: string) => void;
  makeEasier: string;
  makeHarder: string;
}

export function EnvironmentFriction({
  onMakeEasierChange,
  onMakeHarderChange,
  makeEasier,
  makeHarder,
}: EnvironmentFrictionProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Environment & Friction Design</CardTitle>
        <CardDescription>
          Design your environment to make good habits easier and bad habits harder
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-chart-2" />
            <Label htmlFor="make-easier">Make This Habit Easier (Reduce Friction)</Label>
          </div>
          <Textarea
            id="make-easier"
            placeholder="Example: Put my running shoes by the door, prepare my workout clothes the night before, set out my book on my nightstand..."
            value={makeEasier}
            onChange={(e) => onMakeEasierChange(e.target.value)}
            className="min-h-24"
            data-testid="input-make-easier"
          />
          <p className="text-sm text-muted-foreground">
            How can you design your environment to make this habit obvious and easy?
          </p>
        </div>

        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Ban className="w-5 h-5 text-destructive" />
            <Label htmlFor="make-harder">Competing Bad Habits (Add Friction)</Label>
          </div>
          <Textarea
            id="make-harder"
            placeholder="Example: Hide my phone charger in another room, delete social media apps, put junk food in hard-to-reach places..."
            value={makeHarder}
            onChange={(e) => onMakeHarderChange(e.target.value)}
            className="min-h-24"
            data-testid="input-make-harder"
          />
          <p className="text-sm text-muted-foreground">
            What competing habits should be harder to do? How can you add friction?
          </p>
        </div>

        <div className="p-4 bg-muted rounded-lg">
          <p className="text-sm font-medium mb-2">Environment Design Principle</p>
          <p className="text-sm text-muted-foreground">
            The most powerful way to change behavior isn't willpower—it's designing an environment 
            that makes the right choices automatic and wrong choices difficult.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
