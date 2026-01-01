import { db } from "./db";
import { 
  userProfiles, mealPlans, workouts, progressLogs, dailyLogs,
  type UserProfile, type InsertUserProfile,
  type MealPlan, type InsertMealPlan,
  type Workout, type InsertWorkout,
  type ProgressLog, type InsertProgressLog,
  type DailyLog, type InsertDailyLog
} from "@shared/schema";
import { eq, and, desc, gte, lt } from "drizzle-orm";

export interface IStorage {
  // Profile
  getProfile(userId: string): Promise<UserProfile | undefined>;
  createProfile(profile: InsertUserProfile): Promise<UserProfile>;
  updateProfile(userId: string, profile: Partial<InsertUserProfile>): Promise<UserProfile>;

  // Meal Plans
  getMealPlans(userId: string): Promise<MealPlan[]>;
  createMealPlan(plan: InsertMealPlan): Promise<MealPlan>;

  // Workouts
  getWorkouts(userId: string): Promise<Workout[]>;
  createWorkout(workout: InsertWorkout): Promise<Workout>;
  completeWorkout(id: number): Promise<Workout | undefined>;

  // Progress
  getProgressLogs(userId: string): Promise<ProgressLog[]>;
  logProgress(log: InsertProgressLog): Promise<ProgressLog>;

  // Daily Logs
  getDailyLog(userId: string, date: Date): Promise<DailyLog | undefined>;
  upsertDailyLog(userId: string, log: Partial<InsertDailyLog>): Promise<DailyLog>;
}

export class DatabaseStorage implements IStorage {
  async getProfile(userId: string): Promise<UserProfile | undefined> {
    const [profile] = await db.select().from(userProfiles).where(eq(userProfiles.userId, userId));
    return profile;
  }

  async createProfile(profile: InsertUserProfile): Promise<UserProfile> {
    const [newProfile] = await db.insert(userProfiles).values(profile).returning();
    return newProfile;
  }

  async updateProfile(userId: string, updates: Partial<InsertUserProfile>): Promise<UserProfile> {
    const [updated] = await db.update(userProfiles)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(userProfiles.userId, userId))
      .returning();
    return updated;
  }

  async getMealPlans(userId: string): Promise<MealPlan[]> {
    return await db.select().from(mealPlans)
      .where(eq(mealPlans.userId, userId))
      .orderBy(desc(mealPlans.dayOfWeek));
  }

  async createMealPlan(plan: InsertMealPlan): Promise<MealPlan> {
    const [newPlan] = await db.insert(mealPlans).values(plan).returning();
    return newPlan;
  }

  async getWorkouts(userId: string): Promise<Workout[]> {
    const workoutsList = await db.select().from(workouts).where(eq(workouts.userId, userId));
    
    if (workoutsList.length === 0) {
      const initialWorkouts = [
        {
          userId,
          title: "Full Body Awakening",
          duration: 30,
          difficulty: "Beginner",
          focusArea: "Full_Body",
          isCompleted: false,
          exercises: [
            { 
              name: "Jumping Jacks", 
              reps: "30 secs", 
              instructions: "Stand with feet together, jump while spreading arms and legs, then return.",
              animationUrl: "https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExNHJqZ3R5Z3R5Z3R5Z3R5Z3R5Z3R5Z3R5Z3R5Z3R5Z3R5JmVwPXYxX2ludGVybmFsX2dpZl9ieV9pZCZjdD1n/3o7TKMGpx4S7hX5oYw/giphy.gif"
            },
            { 
              name: "Bodyweight Squats", 
              reps: "15 reps", 
              instructions: "Lower your hips as if sitting in a chair, keep your back straight.",
              animationUrl: "https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExNHJqZ3R5Z3R5Z3R5Z3R5Z3R5Z3R5Z3R5Z3R5Z3R5Z3R5JmVwPXYxX2ludGVybmFsX2dpZl9ieV9pZCZjdD1n/3o7TKMGpx4S7hX5oYw/giphy.gif"
            },
            { 
              name: "Push Ups", 
              reps: "10 reps", 
              instructions: "Keep your core tight and lower your chest toward the floor.",
              animationUrl: "https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExNHJqZ3R5Z3R5Z3R5Z3R5Z3R5Z3R5Z3R5Z3R5Z3R5Z3R5JmVwPXYxX2ludGVybmFsX2dpZl9ieV9pZCZjdD1n/3o7TKMGpx4S7hX5oYw/giphy.gif"
            }
          ],
          scheduledDate: new Date()
        },
        {
          userId,
          title: "Core Power",
          duration: 20,
          difficulty: "Intermediate",
          focusArea: "Core",
          isCompleted: false,
          exercises: [
            { name: "Plank", reps: "45 secs", instructions: "Engage core" },
            { name: "Mountain Climbers", reps: "30 reps", instructions: "Keep hips low" },
            { name: "Russian Twists", reps: "20 reps", instructions: "Touch floor each side" }
          ],
          scheduledDate: new Date()
        }
      ];
      
      const seeded = [];
      for (const w of initialWorkouts) {
        const [workout] = await db.insert(workouts).values(w).returning();
        seeded.push(workout);
      }
      return seeded;
    }
    
    return workoutsList;
  }

  async createWorkout(workout: InsertWorkout): Promise<Workout> {
    const [newWorkout] = await db.insert(workouts).values(workout).returning();
    return newWorkout;
  }

  async completeWorkout(id: number): Promise<Workout | undefined> {
    const [updated] = await db.update(workouts)
      .set({ isCompleted: true })
      .where(eq(workouts.id, id))
      .returning();
    return updated;
  }

  async getProgressLogs(userId: string): Promise<ProgressLog[]> {
    return await db.select().from(progressLogs)
      .where(eq(progressLogs.userId, userId))
      .orderBy(desc(progressLogs.date));
  }

  async logProgress(log: InsertProgressLog): Promise<ProgressLog> {
    const [newLog] = await db.insert(progressLogs).values(log).returning();
    return newLog;
  }

  async getDailyLog(userId: string, date: Date): Promise<DailyLog | undefined> {
    // Simple date match (ignoring time for simplicity in this example)
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    const [log] = await db.select().from(dailyLogs)
      .where(and(
        eq(dailyLogs.userId, userId),
        gte(dailyLogs.date, startOfDay),
        lt(dailyLogs.date, endOfDay)
      ));
    return log;
  }

  async upsertDailyLog(userId: string, log: Partial<InsertDailyLog>): Promise<DailyLog> {
    const today = new Date();
    const existing = await this.getDailyLog(userId, today);

    if (existing) {
      const [updated] = await db.update(dailyLogs)
        .set(log)
        .where(eq(dailyLogs.id, existing.id))
        .returning();
      return updated;
    } else {
      const [newLog] = await db.insert(dailyLogs)
        .values({ ...log, userId, date: today } as InsertDailyLog)
        .returning();
      return newLog;
    }
  }
}

export const storage = new DatabaseStorage();
