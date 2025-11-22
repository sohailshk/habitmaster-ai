import { 
  type IdentityAnchor, type InsertIdentityAnchor,
  type Habit, type InsertHabit,
  type HabitCompletion, type InsertHabitCompletion,
  type Reminder, type InsertReminder,
  type RelapseRecovery, type InsertRelapseRecovery,
  type AiCoachingSession, type InsertAiCoachingSession,
  type SharedProgress, type InsertSharedProgress,
  type Reflection, type InsertReflection,
  type Achievement, type InsertAchievement,
  type HabitTemplate, type InsertHabitTemplate,
  identityAnchors,
  habits,
  habitCompletions,
  reminders,
  relapseRecoveries,
  aiCoachingSessions,
  sharedProgress,
  reflections,
  achievements,
  habitTemplates,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  // Identity
  getIdentity(): Promise<IdentityAnchor | undefined>;
  getIdentities(): Promise<IdentityAnchor[]>;
  createIdentity(data: InsertIdentityAnchor): Promise<IdentityAnchor>;
  updateIdentity(id: string, data: InsertIdentityAnchor): Promise<IdentityAnchor | undefined>;
  deleteIdentity(id: string): Promise<boolean>;
  setActiveIdentity(id: string): Promise<IdentityAnchor | undefined>;
  
  // Habits
  getHabits(): Promise<Habit[]>;
  getHabit(id: string): Promise<Habit | undefined>;
  createHabit(data: InsertHabit): Promise<Habit>;
  updateHabit(id: string, data: Partial<Habit>): Promise<Habit | undefined>;
  deleteHabit(id: string): Promise<boolean>;
  
  // Completions
  getCompletions(): Promise<HabitCompletion[]>;
  getCompletionsByHabit(habitId: string): Promise<HabitCompletion[]>;
  createCompletion(data: InsertHabitCompletion): Promise<HabitCompletion>;
  deleteCompletion(id: string): Promise<boolean>;
  
  // Reminders
  getReminders(): Promise<Reminder[]>;
  getRemindersByHabit(habitId: string): Promise<Reminder[]>;
  createReminder(data: InsertReminder): Promise<Reminder>;
  updateReminder(id: string, data: Partial<Reminder>): Promise<Reminder | undefined>;
  deleteReminder(id: string): Promise<boolean>;
  
  // Relapse Recovery
  getRelapseRecoveries(): Promise<RelapseRecovery[]>;
  createRelapseRecovery(data: InsertRelapseRecovery): Promise<RelapseRecovery>;
  
  // AI Coaching
  getAiSessions(): Promise<AiCoachingSession[]>;
  createAiSession(data: InsertAiCoachingSession): Promise<AiCoachingSession>;
  
  // Shared Progress
  getSharedProgress(shareCode: string): Promise<SharedProgress | undefined>;
  createSharedProgress(data: InsertSharedProgress): Promise<SharedProgress>;

  // Reflections
  getReflections(): Promise<Reflection[]>;
  createReflection(data: InsertReflection): Promise<Reflection>;

  // Achievements
  getAchievements(): Promise<Achievement[]>;
  createAchievement(data: InsertAchievement): Promise<Achievement>;

  // Habit Templates
  getHabitTemplates(): Promise<HabitTemplate[]>;
  getHabitTemplate(id: string): Promise<HabitTemplate | undefined>;
}

export class DbStorage implements IStorage {
  // Identity
  async getIdentity(): Promise<IdentityAnchor | undefined> {
    const results = await db.select().from(identityAnchors).where(eq(identityAnchors.isActive, true)).limit(1);
    return results[0];
  }

  async getIdentities(): Promise<IdentityAnchor[]> {
    return await db.select().from(identityAnchors).orderBy(desc(identityAnchors.createdAt));
  }

  async createIdentity(data: InsertIdentityAnchor): Promise<IdentityAnchor> {
    // Check if there's an active identity
    const activeIdentity = await db.select().from(identityAnchors).where(eq(identityAnchors.isActive, true)).limit(1);
    // If no active identity, make this one active
    const shouldBeActive = activeIdentity.length === 0;
    const results = await db.insert(identityAnchors).values({ ...data, isActive: shouldBeActive }).returning();
    return results[0];
  }

  async updateIdentity(id: string, data: InsertIdentityAnchor): Promise<IdentityAnchor | undefined> {
    const results = await db.update(identityAnchors).set(data).where(eq(identityAnchors.id, id)).returning();
    return results[0];
  }

  async deleteIdentity(id: string): Promise<boolean> {
    const results = await db.delete(identityAnchors).where(eq(identityAnchors.id, id)).returning();
    return results.length > 0;
  }

  async setActiveIdentity(id: string): Promise<IdentityAnchor | undefined> {
    await db.update(identityAnchors).set({ isActive: false }).where(eq(identityAnchors.isActive, true));
    const results = await db.update(identityAnchors).set({ isActive: true }).where(eq(identityAnchors.id, id)).returning();
    return results[0];
  }

  // Habits
  async getHabits(): Promise<Habit[]> {
    return await db.select().from(habits).where(eq(habits.isActive, true));
  }

  async getHabit(id: string): Promise<Habit | undefined> {
    const results = await db.select().from(habits).where(eq(habits.id, id)).limit(1);
    return results[0];
  }

  async createHabit(data: InsertHabit): Promise<Habit> {
    const results = await db.insert(habits).values(data).returning();
    return results[0];
  }

  async updateHabit(id: string, data: Partial<Habit>): Promise<Habit | undefined> {
    const results = await db.update(habits).set(data).where(eq(habits.id, id)).returning();
    return results[0];
  }

  async deleteHabit(id: string): Promise<boolean> {
    const results = await db.delete(habits).where(eq(habits.id, id)).returning();
    return results.length > 0;
  }

  // Completions
  async getCompletions(): Promise<HabitCompletion[]> {
    return await db.select().from(habitCompletions).orderBy(desc(habitCompletions.completedAt));
  }

  async getCompletionsByHabit(habitId: string): Promise<HabitCompletion[]> {
    return await db.select().from(habitCompletions)
      .where(eq(habitCompletions.habitId, habitId))
      .orderBy(desc(habitCompletions.completedAt));
  }

  async createCompletion(data: InsertHabitCompletion): Promise<HabitCompletion> {
    const results = await db.insert(habitCompletions).values(data).returning();
    return results[0];
  }

  async deleteCompletion(id: string): Promise<boolean> {
    await db.delete(habitCompletions).where(eq(habitCompletions.id, id));
    return true;
  }

  // Reminders
  async getReminders(): Promise<Reminder[]> {
    return await db.select().from(reminders);
  }

  async getRemindersByHabit(habitId: string): Promise<Reminder[]> {
    return await db.select().from(reminders).where(eq(reminders.habitId, habitId));
  }

  async createReminder(data: InsertReminder): Promise<Reminder> {
    const results = await db.insert(reminders).values(data).returning();
    return results[0];
  }

  async updateReminder(id: string, data: Partial<Reminder>): Promise<Reminder | undefined> {
    const results = await db.update(reminders).set(data).where(eq(reminders.id, id)).returning();
    return results[0];
  }

  async deleteReminder(id: string): Promise<boolean> {
    const results = await db.delete(reminders).where(eq(reminders.id, id)).returning();
    return results.length > 0;
  }

  // Relapse Recovery
  async getRelapseRecoveries(): Promise<RelapseRecovery[]> {
    return await db.select().from(relapseRecoveries);
  }

  async createRelapseRecovery(data: InsertRelapseRecovery): Promise<RelapseRecovery> {
    const results = await db.insert(relapseRecoveries).values(data).returning();
    return results[0];
  }

  // AI Coaching
  async getAiSessions(): Promise<AiCoachingSession[]> {
    return await db.select().from(aiCoachingSessions).orderBy(desc(aiCoachingSessions.createdAt));
  }

  async createAiSession(data: InsertAiCoachingSession): Promise<AiCoachingSession> {
    const results = await db.insert(aiCoachingSessions).values(data).returning();
    return results[0];
  }

  // Shared Progress
  async getSharedProgress(shareCode: string): Promise<SharedProgress | undefined> {
    const results = await db.select().from(sharedProgress)
      .where(eq(sharedProgress.shareCode, shareCode)).limit(1);
    return results[0];
  }

  async createSharedProgress(data: InsertSharedProgress): Promise<SharedProgress> {
    const results = await db.insert(sharedProgress).values(data).returning();
    return results[0];
  }

  // Reflections
  async getReflections(): Promise<Reflection[]> {
    return await db.select().from(reflections).orderBy(desc(reflections.createdAt));
  }

  async createReflection(data: InsertReflection): Promise<Reflection> {
    const results = await db.insert(reflections).values(data).returning();
    return results[0];
  }

  // Achievements
  async getAchievements(): Promise<Achievement[]> {
    return await db.select().from(achievements).orderBy(desc(achievements.unlockedAt));
  }

  async createAchievement(data: InsertAchievement): Promise<Achievement> {
    const results = await db.insert(achievements).values(data).returning();
    return results[0];
  }

  // Habit Templates
  async getHabitTemplates(): Promise<HabitTemplate[]> {
    return await db.select().from(habitTemplates);
  }

  async getHabitTemplate(id: string): Promise<HabitTemplate | undefined> {
    const results = await db.select().from(habitTemplates).where(eq(habitTemplates.id, id)).limit(1);
    return results[0];
  }
}

export const storage = new DbStorage();
