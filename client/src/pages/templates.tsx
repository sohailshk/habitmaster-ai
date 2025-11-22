import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AppHeader } from "@/components/app-header";
import { Plus, Zap, Flame, Dumbbell, BookOpen, PenTool, DollarSign } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { HabitTemplate } from "@shared/schema";

const DEFAULT_TEMPLATES: HabitTemplate[] = [
  {
    id: "template-1",
    name: "Morning Meditation",
    description: "Start your day with mindfulness",
    category: "mindfulness",
    tinyVersion: "Sit quietly for 1 minute",
    fullVersion: "20-minute meditation session",
    cueType: "time",
    cueDetails: { time: "07:00" },
    routine: "Follow a guided meditation",
    reward: "Feel calm and centered",
    difficulty: 1,
  },
  {
    id: "template-2",
    name: "Morning Exercise",
    description: "Build fitness consistently",
    category: "fitness",
    tinyVersion: "Do 1 pushup",
    fullVersion: "30-minute workout",
    cueType: "time",
    cueDetails: { time: "07:30" },
    routine: "Complete the workout routine",
    reward: "Feel energized and strong",
    difficulty: 2,
  },
  {
    id: "template-3",
    name: "Read Daily",
    description: "Expand your knowledge",
    category: "learning",
    tinyVersion: "Read 1 page",
    fullVersion: "Read 30 pages",
    cueType: "after_action",
    cueDetails: { action: "after morning coffee" },
    routine: "Focus on reading without distractions",
    reward: "Learn something new",
    difficulty: 1,
  },
  {
    id: "template-4",
    name: "Journaling",
    description: "Reflect on your day",
    category: "mindfulness",
    tinyVersion: "Write 3 sentences",
    fullVersion: "Write for 10 minutes",
    cueType: "time",
    cueDetails: { time: "21:00" },
    routine: "Reflect on your day in writing",
    reward: "Gain clarity and perspective",
    difficulty: 1,
  },
  {
    id: "template-5",
    name: "Save Money",
    description: "Build financial discipline",
    category: "financial",
    tinyVersion: "Save $1",
    fullVersion: "Save $50",
    cueType: "time",
    cueDetails: { time: "19:00" },
    routine: "Transfer money to savings",
    reward: "Build financial security",
    difficulty: 1,
  },
];

export default function Templates() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [selectedTemplate, setSelectedTemplate] = useState<HabitTemplate | null>(null);

  const { data: templates = DEFAULT_TEMPLATES } = useQuery<HabitTemplate[]>({
    queryKey: ["/api/templates"],
  });

  const createFromTemplateMutation = useMutation({
    mutationFn: async (template: HabitTemplate) => {
      return apiRequest("POST", "/api/habits", {
        name: template.name,
        tinyVersion: template.tinyVersion,
        fullVersion: template.fullVersion,
        currentLevel: 1,
        cueType: template.cueType,
        cueDetails: template.cueDetails,
        routine: template.routine,
        reward: template.reward,
        category: template.category,
        difficulty: template.difficulty,
        isFinancial: false,
        isActive: true,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/habits"] });
      toast({
        title: "Habit created!",
        description: "Started from template. Begin small and scale up!",
      });
      setLocation("/dashboard");
    },
  });

  const categoryIcons = {
    mindfulness: Flame,
    fitness: Dumbbell,
    learning: BookOpen,
    health: Zap,
    productivity: PenTool,
    financial: DollarSign,
  };

  return (
    <div className="min-h-screen bg-background">
      <AppHeader />
      <div className="max-w-6xl mx-auto p-6 space-y-6">
        <div className="space-y-2">
          <h1 className="text-4xl md:text-5xl font-bold font-display">Habit Templates</h1>
          <p className="text-lg text-muted-foreground">
            Start with proven habits designed by experts. Pick one and customize it for your goals.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {templates.map((template) => {
            const IconComponent = categoryIcons[template.category as keyof typeof categoryIcons] || Zap;
            return (
              <Card
                key={template.id}
                className="hover-elevate cursor-pointer transition-all h-full flex flex-col border border-border/50 dark:border-border/40"
                onClick={() => setSelectedTemplate(template)}
                data-testid={`card-template-${template.id}`}
              >
                <CardHeader className="pb-2 pt-4 px-4">
                  <div className="flex items-start gap-3 mb-2">
                    <div className="p-2 rounded-lg bg-primary/10 dark:bg-primary/20 flex-shrink-0">
                      <IconComponent className="w-4 h-4 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <CardTitle className="text-base font-semibold leading-tight">{template.name}</CardTitle>
                      <CardDescription className="text-xs mt-1 line-clamp-2">{template.description}</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3 flex-1 flex flex-col px-4 py-3">
                  <div className="space-y-2.5 flex-1">
                    <div className="bg-muted/30 dark:bg-muted/20 rounded-md p-2.5">
                      <p className="font-medium text-primary text-xs uppercase tracking-wide mb-1">Start Tiny</p>
                      <p className="text-sm leading-snug text-foreground">{template.tinyVersion}</p>
                    </div>
                    <div className="bg-muted/30 dark:bg-muted/20 rounded-md p-2.5">
                      <p className="font-medium text-primary text-xs uppercase tracking-wide mb-1">Go Full</p>
                      <p className="text-sm leading-snug text-foreground">{template.fullVersion}</p>
                    </div>
                  </div>
                  <Button
                    onClick={(e) => {
                      e.stopPropagation();
                      createFromTemplateMutation.mutate(template);
                    }}
                    disabled={createFromTemplateMutation.isPending}
                    size="sm"
                    className="w-full mt-auto"
                    data-testid={`button-use-template-${template.id}`}
                  >
                    <Plus className="w-3 h-3 mr-1.5" />
                    Use Template
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {selectedTemplate && (
          <Card className="border-2 border-primary">
            <CardHeader>
              <CardTitle>{selectedTemplate.name}</CardTitle>
              <CardDescription>{selectedTemplate.description}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-semibold text-muted-foreground mb-1">Tiny Version</p>
                  <p>{selectedTemplate.tinyVersion}</p>
                </div>
                <div>
                  <p className="text-sm font-semibold text-muted-foreground mb-1">Full Version</p>
                  <p>{selectedTemplate.fullVersion}</p>
                </div>
                <div>
                  <p className="text-sm font-semibold text-muted-foreground mb-1">Routine</p>
                  <p>{selectedTemplate.routine}</p>
                </div>
                <div>
                  <p className="text-sm font-semibold text-muted-foreground mb-1">Reward</p>
                  <p>{selectedTemplate.reward}</p>
                </div>
              </div>
              <Button
                onClick={() => createFromTemplateMutation.mutate(selectedTemplate)}
                disabled={createFromTemplateMutation.isPending}
                size="lg"
                className="w-full"
                data-testid="button-create-from-template"
              >
                <Zap className="w-4 h-4 mr-2" />
                Create Habit from This Template
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
