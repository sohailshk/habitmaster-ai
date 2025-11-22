import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { getAICoaching } from "./openai";
import { 
  insertIdentityAnchorSchema,
  insertHabitSchema,
  insertHabitCompletionSchema,
  insertReminderSchema,
  insertAiCoachingSessionSchema,
  insertSharedProgressSchema,
  insertReflectionSchema,
  insertRelapseRecoverySchema,
  insertAchievementSchema,
  insertHabitTemplateSchema,
} from "@shared/schema";
import { randomBytes } from "crypto";

export async function registerRoutes(app: Express): Promise<Server> {
  // Identity Routes
  app.get("/api/identity", async (req, res) => {
    try {
      const identity = await storage.getIdentity();
      res.json(identity || null);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch identity" });
    }
  });

  app.get("/api/identities", async (req, res) => {
    try {
      const identities = await storage.getIdentities();
      res.json(identities);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch identities" });
    }
  });

  app.post("/api/identity", async (req, res) => {
    try {
      const data = insertIdentityAnchorSchema.parse(req.body);
      const identity = await storage.createIdentity(data);
      res.json(identity);
    } catch (error) {
      res.status(400).json({ error: "Invalid identity data" });
    }
  });

  app.patch("/api/identity/:id", async (req, res) => {
    try {
      const data = insertIdentityAnchorSchema.parse(req.body);
      const identity = await storage.updateIdentity(req.params.id, data);
      res.json(identity);
    } catch (error) {
      res.status(400).json({ error: "Invalid identity data" });
    }
  });

  app.delete("/api/identity/:id", async (req, res) => {
    try {
      const success = await storage.deleteIdentity(req.params.id);
      res.json({ success });
    } catch (error) {
      res.status(400).json({ error: "Failed to delete identity" });
    }
  });

  app.patch("/api/identity/:id/activate", async (req, res) => {
    try {
      const identity = await storage.setActiveIdentity(req.params.id);
      res.json(identity);
    } catch (error) {
      res.status(400).json({ error: "Failed to activate identity" });
    }
  });

  // Habit Routes
  app.get("/api/habits", async (req, res) => {
    try {
      const habits = await storage.getHabits();
      res.json(habits);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch habits" });
    }
  });

  app.get("/api/habits/:id", async (req, res) => {
    try {
      const habit = await storage.getHabit(req.params.id);
      if (!habit) {
        return res.status(404).json({ error: "Habit not found" });
      }
      res.json(habit);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch habit" });
    }
  });

  app.post("/api/habits", async (req, res) => {
    try {
      const data = insertHabitSchema.parse(req.body);
      const habit = await storage.createHabit(data);
      res.json(habit);
    } catch (error) {
      console.error("Create habit error:", error);
      res.status(400).json({ error: "Invalid habit data" });
    }
  });

  app.patch("/api/habits/:id", async (req, res) => {
    try {
      const updated = await storage.updateHabit(req.params.id, req.body);
      if (!updated) {
        return res.status(404).json({ error: "Habit not found" });
      }
      res.json(updated);
    } catch (error) {
      res.status(400).json({ error: "Failed to update habit" });
    }
  });

  app.patch("/api/habits/:id/level-up", async (req, res) => {
    try {
      const habit = await storage.getHabit(req.params.id);
      if (!habit) {
        return res.status(404).json({ error: "Habit not found" });
      }
      
      const newLevel = Math.min(habit.currentLevel + 1, 3);
      const updated = await storage.updateHabit(req.params.id, { currentLevel: newLevel });
      res.json(updated);
    } catch (error) {
      res.status(400).json({ error: "Failed to level up habit" });
    }
  });

  app.delete("/api/habits/:id", async (req, res) => {
    try {
      const success = await storage.deleteHabit(req.params.id);
      if (!success) {
        return res.status(404).json({ error: "Habit not found" });
      }
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete habit" });
    }
  });

  // Completion Routes
  app.get("/api/completions", async (req, res) => {
    try {
      const { habitId } = req.query;
      if (habitId && typeof habitId === 'string') {
        const completions = await storage.getCompletionsByHabit(habitId);
        return res.json(completions);
      }
      const completions = await storage.getCompletions();
      res.json(completions);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch completions" });
    }
  });

  app.post("/api/completions", async (req, res) => {
    try {
      const data = insertHabitCompletionSchema.parse(req.body);
      const completion = await storage.createCompletion(data);
      res.json(completion);
    } catch (error) {
      console.error("Create completion error:", error);
      res.status(400).json({ error: "Invalid completion data" });
    }
  });

  // Stats Route
  app.get("/api/stats", async (req, res) => {
    try {
      const habits = await storage.getHabits();
      const completions = await storage.getCompletions();
      
      const today = new Date().toDateString();
      const completedToday = new Set(
        completions.filter(c => new Date(c.completedAt).toDateString() === today)
          .map(c => c.habitId)
      ).size;

      // Calculate longest streak across all habits
      let longestStreak = 0;
      habits.forEach(habit => {
        const habitCompletions = completions
          .filter(c => c.habitId === habit.id)
          .sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime());
        
        let streak = 0;
        let currentDate = new Date();
        currentDate.setHours(0, 0, 0, 0);

        for (const completion of habitCompletions) {
          const completionDate = new Date(completion.completedAt);
          completionDate.setHours(0, 0, 0, 0);
          
          const daysDiff = Math.floor((currentDate.getTime() - completionDate.getTime()) / (1000 * 60 * 60 * 24));
          
          if (daysDiff === streak) {
            streak++;
          } else {
            break;
          }
        }
        
        longestStreak = Math.max(longestStreak, streak);
      });

      res.json({
        totalHabits: habits.length,
        completedToday,
        longestStreak,
        totalCompletions: completions.length,
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch stats" });
    }
  });

  // AI Coaching Routes
  app.post("/api/ai/coach", async (req, res) => {
    try {
      const { prompt, habitIds } = req.body;
      
      if (!prompt || typeof prompt !== 'string') {
        return res.status(400).json({ error: "Prompt is required" });
      }

      const habits = await storage.getHabits();
      const completions = await storage.getCompletions();

      const response = await getAICoaching(prompt, habits, completions);

      const session = await storage.createAiSession({
        prompt,
        response,
        habitIds: habitIds || null,
      });

      res.json(session);
    } catch (error) {
      console.error("AI coaching error:", error);
      res.status(500).json({ error: "Failed to get AI coaching" });
    }
  });

  app.get("/api/ai/sessions", async (req, res) => {
    try {
      const sessions = await storage.getAiSessions();
      res.json(sessions);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch AI sessions" });
    }
  });

  // Sharing Routes
  app.post("/api/share", async (req, res) => {
    try {
      const { habitId, streak } = req.body;
      const shareCode = randomBytes(8).toString('hex');
      
      const shared = await storage.createSharedProgress({
        habitId,
        shareCode,
        streak,
      });

      res.json(shared);
    } catch (error) {
      res.status(500).json({ error: "Failed to create share link" });
    }
  });

  app.get("/api/shared/:code", async (req, res) => {
    try {
      const shared = await storage.getSharedProgress(req.params.code);
      if (!shared) {
        return res.status(404).json({ error: "Shared progress not found" });
      }
      
      const habit = await storage.getHabit(shared.habitId);
      res.json({ shared, habit });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch shared progress" });
    }
  });

  // Reminder Routes
  app.get("/api/reminders", async (req, res) => {
    try {
      const { habitId } = req.query;
      if (habitId && typeof habitId === 'string') {
        const reminders = await storage.getRemindersByHabit(habitId);
        return res.json(reminders);
      }
      const reminders = await storage.getReminders();
      res.json(reminders);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch reminders" });
    }
  });

  app.post("/api/reminders", async (req, res) => {
    try {
      const data = insertReminderSchema.parse(req.body);
      const reminder = await storage.createReminder(data);
      res.json(reminder);
    } catch (error) {
      res.status(400).json({ error: "Invalid reminder data" });
    }
  });

  app.patch("/api/reminders/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const reminder = await storage.updateReminder(id, req.body);
      if (!reminder) {
        return res.status(404).json({ error: "Reminder not found" });
      }
      res.json(reminder);
    } catch (error) {
      res.status(400).json({ error: "Failed to update reminder" });
    }
  });

  app.delete("/api/reminders/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteReminder(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Reminder not found" });
      }
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete reminder" });
    }
  });

  // Reflection Routes
  app.get("/api/reflections", async (req, res) => {
    try {
      const reflections = await storage.getReflections();
      res.json(reflections);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch reflections" });
    }
  });

  app.post("/api/reflections", async (req, res) => {
    try {
      const data = insertReflectionSchema.parse(req.body);
      const reflection = await storage.createReflection(data);
      res.json(reflection);
    } catch (error) {
      res.status(400).json({ error: "Invalid reflection data" });
    }
  });

  // Relapse Recovery Routes
  app.get("/api/relapse", async (req, res) => {
    try {
      const recoveries = await storage.getRelapseRecoveries();
      res.json(recoveries);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch relapse recoveries" });
    }
  });

  app.post("/api/relapse", async (req, res) => {
    try {
      const data = insertRelapseRecoverySchema.parse(req.body);
      const recovery = await storage.createRelapseRecovery(data);
      res.json(recovery);
    } catch (error) {
      res.status(400).json({ error: "Invalid relapse recovery data" });
    }
  });

  // Achievement Routes
  app.get("/api/achievements", async (req, res) => {
    try {
      const achs = await storage.getAchievements();
      res.json(achs);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch achievements" });
    }
  });

  app.post("/api/achievements", async (req, res) => {
    try {
      const data = insertAchievementSchema.parse(req.body);
      const ach = await storage.createAchievement(data);
      res.json(ach);
    } catch (error) {
      res.status(400).json({ error: "Invalid achievement data" });
    }
  });

  // Habit Templates Routes
  const DEFAULT_TEMPLATES = [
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
      reward: "See your wealth grow",
      difficulty: 1,
    },
    {
      id: "template-6",
      name: "Learn to Code",
      description: "Master programming skills",
      category: "learning",
      tinyVersion: "Complete 1 code challenge",
      fullVersion: "Build a small project",
      cueType: "after_action",
      cueDetails: { action: "after lunch" },
      routine: "Focus on learning and building",
      reward: "Feel productive and skilled",
      difficulty: 3,
    },
    {
      id: "template-7",
      name: "Drink Water",
      description: "Stay hydrated throughout the day",
      category: "health",
      tinyVersion: "Drink 1 glass of water",
      fullVersion: "Drink 8+ glasses daily",
      cueType: "time",
      cueDetails: { time: "08:00" },
      routine: "Pour a glass and drink it completely",
      reward: "Feel refreshed and healthy",
      difficulty: 1,
    },
    {
      id: "template-8",
      name: "Stretch Routine",
      description: "Improve flexibility and reduce tension",
      category: "fitness",
      tinyVersion: "Stretch for 2 minutes",
      fullVersion: "Full 15-minute stretching routine",
      cueType: "after_action",
      cueDetails: { action: "after waking up" },
      routine: "Follow a stretching guide",
      reward: "Feel loose and mobile",
      difficulty: 1,
    },
    {
      id: "template-9",
      name: "Gratitude Practice",
      description: "Cultivate positive mindset",
      category: "mindfulness",
      tinyVersion: "Write 1 thing you're grateful for",
      fullVersion: "Write 5 things and reflect",
      cueType: "time",
      cueDetails: { time: "19:30" },
      routine: "Thoughtfully list what you're grateful for",
      reward: "Feel more positive and appreciative",
      difficulty: 1,
    },
    {
      id: "template-10",
      name: "Learn a Skill",
      description: "Master a new ability",
      category: "learning",
      tinyVersion: "Practice for 5 minutes",
      fullVersion: "Practice for 30 minutes",
      cueType: "time",
      cueDetails: { time: "18:00" },
      routine: "Practice the skill deliberately",
      reward: "Make progress toward mastery",
      difficulty: 2,
    },
    {
      id: "template-11",
      name: "Track Spending",
      description: "Achieve financial awareness",
      category: "financial",
      tinyVersion: "Log 1 purchase",
      fullVersion: "Log all purchases for the day",
      cueType: "after_action",
      cueDetails: { action: "after each purchase" },
      routine: "Write down purchase details",
      reward: "Understand your spending patterns",
      difficulty: 1,
    },
    {
      id: "template-12",
      name: "Walk Outside",
      description: "Get movement and fresh air",
      category: "fitness",
      tinyVersion: "Walk for 5 minutes",
      fullVersion: "Walk for 30 minutes",
      cueType: "time",
      cueDetails: { time: "17:00" },
      routine: "Step outside and walk",
      reward: "Boost mood and energy",
      difficulty: 1,
    },
    {
      id: "template-13",
      name: "Deep Breathing",
      description: "Reduce stress and anxiety",
      category: "mindfulness",
      tinyVersion: "5 deep breaths",
      fullVersion: "10-minute breathing exercise",
      cueType: "after_action",
      cueDetails: { action: "when feeling stressed" },
      routine: "Breathe slowly and deliberately",
      reward: "Feel calm and centered",
      difficulty: 1,
    },
    {
      id: "template-14",
      name: "Meal Prep",
      description: "Eat healthier consistently",
      category: "health",
      tinyVersion: "Prepare 1 meal",
      fullVersion: "Prep 5 healthy meals",
      cueType: "time",
      cueDetails: { time: "15:00" },
      routine: "Cook and portion meals",
      reward: "Have healthy options ready",
      difficulty: 2,
    },
    {
      id: "template-15",
      name: "Practice Language",
      description: "Become fluent in a new language",
      category: "learning",
      tinyVersion: "Learn 1 new word",
      fullVersion: "Complete 20-minute lesson",
      cueType: "time",
      cueDetails: { time: "12:00" },
      routine: "Use language learning app or book",
      reward: "Progress toward fluency",
      difficulty: 2,
    },
    {
      id: "template-16",
      name: "Clear Desk",
      description: "Maintain an organized workspace",
      category: "productivity",
      tinyVersion: "Clear 1 area of your desk",
      fullVersion: "Completely organize your workspace",
      cueType: "after_action",
      cueDetails: { action: "before starting work" },
      routine: "Put things in their proper place",
      reward: "Have a clean, focused space",
      difficulty: 1,
    },
    {
      id: "template-17",
      name: "Sleep On Time",
      description: "Establish consistent sleep schedule",
      category: "health",
      tinyVersion: "Get to bed 10 minutes earlier",
      fullVersion: "Sleep at consistent time every night",
      cueType: "time",
      cueDetails: { time: "22:00" },
      routine: "Prepare for bed and sleep",
      reward: "Wake up refreshed and energized",
      difficulty: 1,
    },
    {
      id: "template-18",
      name: "Review Goals",
      description: "Stay aligned with your vision",
      category: "productivity",
      tinyVersion: "Read your goals for 1 minute",
      fullVersion: "Review and update goals for 10 minutes",
      cueType: "time",
      cueDetails: { time: "20:00" },
      routine: "Reflect on your progress",
      reward: "Stay motivated and focused",
      difficulty: 1,
    },
  ];

  app.get("/api/templates", async (req, res) => {
    try {
      const templates = await storage.getHabitTemplates();
      if (templates.length === 0) {
        return res.json(DEFAULT_TEMPLATES);
      }
      res.json(templates);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch templates" });
    }
  });

  app.get("/api/templates/:id", async (req, res) => {
    try {
      const template = await storage.getHabitTemplate(req.params.id);
      if (!template) {
        return res.status(404).json({ error: "Template not found" });
      }
      res.json(template);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch template" });
    }
  });

  // Undo Completion
  app.delete("/api/completions/:id", async (req, res) => {
    try {
      const { id } = req.params;
      await storage.deleteCompletion(id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete completion" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
