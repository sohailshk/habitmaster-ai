import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Bell, Plus, Trash2 } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Reminder } from "@shared/schema";

interface ReminderManagerProps {
  habitId: string;
}

export function ReminderManager({ habitId }: ReminderManagerProps) {
  const { toast } = useToast();
  const [time, setTime] = useState("07:00");
  const [selectedDays, setSelectedDays] = useState<number[]>([0, 1, 2, 3, 4, 5, 6]);

  const { data: reminders } = useQuery<Reminder[]>({
    queryKey: ["/api/reminders", habitId],
  });

  const createReminderMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/reminders", {
        habitId,
        time,
        days: selectedDays,
        isActive: true,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/reminders", habitId] });
      setTime("07:00");
      toast({ title: "Reminder created", description: "You'll be notified at the scheduled time" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to create reminder", variant: "destructive" });
    },
  });

  const deleteReminderMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/api/reminders/${id}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/reminders", habitId] });
      toast({ title: "Reminder deleted" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to delete reminder", variant: "destructive" });
    },
  });

  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  const toggleDay = (day: number) => {
    setSelectedDays(prev =>
      prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day].sort()
    );
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Bell className="w-5 h-5 text-primary" />
          <CardTitle>Smart Reminders</CardTitle>
        </div>
        <CardDescription>Set up contextual notifications for this habit</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Add New Reminder */}
        <div className="space-y-4 p-4 bg-muted rounded-lg">
          <div className="space-y-2">
            <Label htmlFor="reminder-time">Reminder Time</Label>
            <Input
              id="reminder-time"
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              data-testid="input-reminder-time"
            />
          </div>

          <div className="space-y-2">
            <Label>Days of Week</Label>
            <div className="flex gap-2">
              {days.map((day, i) => (
                <button
                  key={i}
                  onClick={() => toggleDay(i)}
                  className={`px-3 py-2 rounded-lg border transition-all ${
                    selectedDays.includes(i)
                      ? 'bg-primary text-primary-foreground border-primary'
                      : 'border-border hover-elevate'
                  }`}
                  data-testid={`button-day-${i}`}
                >
                  {day}
                </button>
              ))}
            </div>
          </div>

          <Button
            onClick={() => createReminderMutation.mutate()}
            disabled={createReminderMutation.isPending}
            className="w-full"
            data-testid="button-add-reminder"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Reminder
          </Button>
        </div>

        {/* Existing Reminders */}
        {reminders && reminders.length > 0 && (
          <div className="space-y-2">
            <Label>Active Reminders</Label>
            {reminders.map((reminder) => (
              <div
                key={reminder.id}
                className="flex items-center justify-between p-3 rounded-lg border"
              >
                <div className="flex items-center gap-3">
                  <Bell className="w-4 h-4 text-muted-foreground" />
                  <div>
                    <p className="font-medium">{reminder.time}</p>
                    <div className="flex gap-1 mt-1">
                      {(reminder.days as number[]).map((day) => (
                        <Badge key={day} variant="secondary" className="text-xs">
                          {days[day]}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => deleteReminderMutation.mutate(reminder.id)}
                  data-testid={`button-delete-reminder-${reminder.id}`}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
