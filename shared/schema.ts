import { pgTable, text, serial, integer, boolean, timestamp, jsonb, doublePrecision } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

// Export Auth & Chat models from blueprints
export * from "./models/auth";
export * from "./models/chat";

import { users } from "./models/auth";

// === HEALTH & FITNESS TABLES ===

export const userProfiles = pgTable("user_profiles", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id), // Link to auth user
  age: integer("age").notNull(),
  gender: text("gender").notNull(), // 'male', 'female', 'other'
  height: integer("height").notNull(), // in cm
  weight: doublePrecision("weight").notNull(), // in kg
  activityLevel: text("activity_level").notNull(), // 'sedentary', 'light', 'moderate', 'active', 'very_active'
  dietaryPreferences: text("dietary_preferences").array(), // ['vegetarian', 'keto', etc]
  allergies: text("allergies").array(),
  goal: text("goal").notNull(), // 'lose_weight', 'gain_muscle', 'maintain'
  targetWeight: doublePrecision("target_weight"),
  dailyCalories: integer("daily_calories"),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const mealPlans = pgTable("meal_plans", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id),
  dayOfWeek: text("day_of_week").notNull(), // 'monday', etc.
  meals: jsonb("meals").notNull(), // Array of { type: 'breakfast', name: '...', calories: 500, macros: {...} }
  generatedBy: text("generated_by").default('ai'), // 'ai' or 'expert'
  createdAt: timestamp("created_at").defaultNow(),
});

export const workouts = pgTable("workouts", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id),
  title: text("title").notNull(),
  focusArea: text("focus_area").notNull(), // 'full_body', 'belly_fat', etc.
  difficulty: text("difficulty").notNull(), // 'beginner', 'intermediate', 'advanced'
  duration: integer("duration").notNull(), // minutes
  exercises: jsonb("exercises").notNull(), // Array of { name: 'Pushups', reps: '10', videoUrl: '...' }
  isCompleted: boolean("is_completed").default(false),
  scheduledDate: timestamp("scheduled_date"),
});

export const progressLogs = pgTable("progress_logs", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id),
  date: timestamp("date").defaultNow(),
  weight: doublePrecision("weight").notNull(),
  notes: text("notes"),
  mood: text("mood"),
});

export const dailyLogs = pgTable("daily_logs", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id),
  date: timestamp("date").defaultNow(),
  caloriesConsumed: integer("calories_consumed").default(0),
  waterIntake: integer("water_intake").default(0), // in ml
  sleepHours: doublePrecision("sleep_hours").default(0),
  steps: integer("steps").default(0),
});

// === RELATIONS ===
export const userProfilesRelations = relations(userProfiles, ({ one }) => ({
  user: one(users, {
    fields: [userProfiles.userId],
    references: [users.id],
  }),
}));

// === SCHEMAS ===
export const insertUserProfileSchema = createInsertSchema(userProfiles).omit({ id: true, updatedAt: true });
export const insertMealPlanSchema = createInsertSchema(mealPlans).omit({ id: true, createdAt: true });
export const insertWorkoutSchema = createInsertSchema(workouts).omit({ id: true });
export const insertProgressLogSchema = createInsertSchema(progressLogs).omit({ id: true, date: true });
export const insertDailyLogSchema = createInsertSchema(dailyLogs).omit({ id: true, date: true });

// === TYPES ===
export type UserProfile = typeof userProfiles.$inferSelect;
export type InsertUserProfile = z.infer<typeof insertUserProfileSchema>;
export type MealPlan = typeof mealPlans.$inferSelect;
export type InsertMealPlan = z.infer<typeof insertMealPlanSchema>;
export type Workout = typeof workouts.$inferSelect;
export type InsertWorkout = z.infer<typeof insertWorkoutSchema>;
export type ProgressLog = typeof progressLogs.$inferSelect;
export type InsertProgressLog = z.infer<typeof insertProgressLogSchema>;
export type DailyLog = typeof dailyLogs.$inferSelect;
export type InsertDailyLog = z.infer<typeof insertDailyLogSchema>;
