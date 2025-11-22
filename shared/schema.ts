import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, boolean, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Identity Anchors - Who you want to become
export const identityAnchors = pgTable("identity_anchors", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  statement: text("statement").notNull(), // "I am someone who..."
  isActive: boolean("is_active").default(false).notNull(), // Track current identity
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Habits with complete behavior change framework
export const habits = pgTable("habits", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  
  // Tiny Habits Framework
  tinyVersion: text("tiny_version").notNull(), // The ridiculously small starting action
  fullVersion: text("full_version").notNull(), // The eventual full habit
  currentLevel: integer("current_level").default(1).notNull(), // 1=tiny, 2=medium, 3=full
  
  // Habit Loop Components
  cueType: text("cue_type").notNull(), // 'time', 'location', 'after_action', 'calendar_event'
  cueDetails: jsonb("cue_details").notNull(), // {time: "7:00 AM"} or {action: "after_coffee"}
  routine: text("routine").notNull(), // The behavior itself
  reward: text("reward").notNull(), // The positive reinforcement
  
  // If-Then Implementation Intentions
  ifThenPlan: text("if_then_plan"), // "If [trigger], then I will [action]"
  
  // Stacking
  stackedAfterHabitId: varchar("stacked_after_habit_id"),
  
  // Category and Difficulty
  category: text("category").notNull(), // 'health', 'productivity', 'fitness', 'learning', 'financial'
  difficulty: integer("difficulty").default(1).notNull(), // 1-5
  
  // Financial habits
  isFinancial: boolean("is_financial").default(false).notNull(),
  financialAmount: integer("financial_amount"), // In cents
  financialFrequency: text("financial_frequency"), // 'daily', 'weekly', 'monthly'
  
  // Environment Design
  makeEasier: text("make_easier"), // How to reduce friction
  makeHarder: text("make_harder"), // How to add friction to bad habits
  
  // Weekly Goal
  weeklyGoal: integer("weekly_goal"), // Target completions per week
  
  // Metadata
  createdAt: timestamp("created_at").defaultNow().notNull(),
  isActive: boolean("is_active").default(true).notNull(),
});

// Habit Completions for tracking
export const habitCompletions = pgTable("habit_completions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  habitId: varchar("habit_id").notNull().references(() => habits.id, { onDelete: 'cascade' }),
  completedAt: timestamp("completed_at").defaultNow().notNull(),
  isPartial: boolean("is_partial").default(false).notNull(), // Support partial completions
  notes: text("notes"), // Optional reflection notes
});

// Reminders for habits
export const reminders = pgTable("reminders", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  habitId: varchar("habit_id").notNull().references(() => habits.id, { onDelete: 'cascade' }),
  time: text("time").notNull(), // "07:00", "14:30", etc.
  days: jsonb("days").notNull(), // [0,1,2,3,4,5,6] for days of week
  isActive: boolean("is_active").default(true).notNull(),
});

// Relapse Recovery Tracking
export const relapseRecoveries = pgTable("relapse_recoveries", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  habitId: varchar("habit_id").notNull().references(() => habits.id, { onDelete: 'cascade' }),
  missedDate: timestamp("missed_date").notNull(),
  recoveryAction: text("recovery_action").notNull(), // The micro fallback they chose
  recoveredAt: timestamp("recovered_at"),
});

// AI Coaching Sessions - Track AI recommendations
export const aiCoachingSessions = pgTable("ai_coaching_sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  prompt: text("prompt").notNull(),
  response: text("response").notNull(),
  habitIds: jsonb("habit_ids"), // Array of habit IDs analyzed
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Social Accountability - Share progress
export const sharedProgress = pgTable("shared_progress", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  habitId: varchar("habit_id").notNull().references(() => habits.id, { onDelete: 'cascade' }),
  shareCode: text("share_code").notNull().unique(),
  streak: integer("streak").notNull(),
  sharedAt: timestamp("shared_at").defaultNow().notNull(),
});

// Daily Reflections
export const reflections = pgTable("reflections", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  content: text("content").notNull(),
  type: text("type").notNull(), // 'daily' or 'weekly'
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Achievements/Badges
export const achievements = pgTable("achievements", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description").notNull(),
  icon: text("icon").notNull(), // emoji or icon name
  requirement: text("requirement").notNull(), // JSON description of requirement
  unlockedAt: timestamp("unlocked_at").defaultNow().notNull(),
});

// Habit Templates for easy creation
export const habitTemplates = pgTable("habit_templates", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description").notNull(),
  category: text("category").notNull(),
  tinyVersion: text("tiny_version").notNull(),
  fullVersion: text("full_version").notNull(),
  cueType: text("cue_type").notNull(),
  cueDetails: jsonb("cue_details").notNull(),
  routine: text("routine").notNull(),
  reward: text("reward").notNull(),
  difficulty: integer("difficulty").notNull(),
});

// Insert Schemas
export const insertIdentityAnchorSchema = createInsertSchema(identityAnchors).omit({
  id: true,
  createdAt: true,
});

export const insertHabitSchema = createInsertSchema(habits).omit({
  id: true,
  createdAt: true,
});

export const insertHabitCompletionSchema = createInsertSchema(habitCompletions).omit({
  id: true,
  completedAt: true,
});

export const insertReminderSchema = createInsertSchema(reminders).omit({
  id: true,
});

export const insertRelapseRecoverySchema = createInsertSchema(relapseRecoveries).omit({
  id: true,
});

export const insertAiCoachingSessionSchema = createInsertSchema(aiCoachingSessions).omit({
  id: true,
  createdAt: true,
});

export const insertSharedProgressSchema = createInsertSchema(sharedProgress).omit({
  id: true,
  sharedAt: true,
});

export const insertReflectionSchema = createInsertSchema(reflections).omit({
  id: true,
  createdAt: true,
});

export const insertAchievementSchema = createInsertSchema(achievements).omit({
  id: true,
  unlockedAt: true,
});

export const insertHabitTemplateSchema = createInsertSchema(habitTemplates).omit({
  id: true,
});

// Types
export type InsertIdentityAnchor = z.infer<typeof insertIdentityAnchorSchema>;
export type IdentityAnchor = typeof identityAnchors.$inferSelect;

export type InsertHabit = z.infer<typeof insertHabitSchema>;
export type Habit = typeof habits.$inferSelect;

export type InsertHabitCompletion = z.infer<typeof insertHabitCompletionSchema>;
export type HabitCompletion = typeof habitCompletions.$inferSelect;

export type InsertReminder = z.infer<typeof insertReminderSchema>;
export type Reminder = typeof reminders.$inferSelect;

export type InsertRelapseRecovery = z.infer<typeof insertRelapseRecoverySchema>;
export type RelapseRecovery = typeof relapseRecoveries.$inferSelect;

export type InsertAiCoachingSession = z.infer<typeof insertAiCoachingSessionSchema>;
export type AiCoachingSession = typeof aiCoachingSessions.$inferSelect;

export type InsertSharedProgress = z.infer<typeof insertSharedProgressSchema>;
export type SharedProgress = typeof sharedProgress.$inferSelect;

export type InsertReflection = z.infer<typeof insertReflectionSchema>;
export type Reflection = typeof reflections.$inferSelect;

export type InsertAchievement = z.infer<typeof insertAchievementSchema>;
export type Achievement = typeof achievements.$inferSelect;

export type InsertHabitTemplate = z.infer<typeof insertHabitTemplateSchema>;
export type HabitTemplate = typeof habitTemplates.$inferSelect;
