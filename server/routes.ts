import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { setupAuth, registerAuthRoutes } from "./replit_integrations/auth";
import { registerChatRoutes } from "./replit_integrations/chat";
import { registerImageRoutes } from "./replit_integrations/image";
import { isAuthenticated } from "./replit_integrations/auth";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // === INTEGRATIONS ===
  await setupAuth(app);
  registerAuthRoutes(app);
  registerChatRoutes(app);
  registerImageRoutes(app);

  // === APP ROUTES ===

  // Profile
  app.get(api.profile.get.path, isAuthenticated, async (req, res) => {
    const userId = (req.user as any).claims.sub;
    const profile = await storage.getProfile(userId);
    if (!profile) return res.status(404).json({ message: "Profile not found" });
    res.json(profile);
  });

  app.post(api.profile.create.path, isAuthenticated, async (req, res) => {
    try {
      const userId = (req.user as any).claims.sub;
      const input = api.profile.create.input.parse(req.body);
      const profile = await storage.createProfile({ ...input, userId });
      res.status(201).json(profile);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.message });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.put(api.profile.update.path, isAuthenticated, async (req, res) => {
    try {
      const userId = (req.user as any).claims.sub;
      const input = api.profile.update.input.parse(req.body);
      const profile = await storage.updateProfile(userId, input);
      res.json(profile);
    } catch (err) {
      if (err instanceof z.ZodError) return res.status(400).json({ message: err.message });
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Meal Plans
  app.get(api.mealPlans.list.path, isAuthenticated, async (req, res) => {
    const userId = (req.user as any).claims.sub;
    const plans = await storage.getMealPlans(userId);
    res.json(plans);
  });

  app.post(api.mealPlans.generate.path, isAuthenticated, async (req, res) => {
    // Mock AI generation for now - ideally this calls OpenAI via batch process
    const userId = (req.user as any).claims.sub;
    const { days } = req.body;
    
    // Create dummy plans
    const plans = [];
    const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const today = new Date();

    for (let i = 0; i < (days || 7); i++) {
      const currentDay = new Date(today);
      currentDay.setDate(today.getDate() + i);
      const dayName = daysOfWeek[currentDay.getDay()];

      const plan = await storage.createMealPlan({
        userId,
        dayOfWeek: dayName,
        meals: [
          { 
            type: 'breakfast', 
            name: 'Healthy Morning Bowl', 
            calories: 350, 
            protein: 20,
            carbs: 45,
            fat: 10,
            description: 'A nutritious mix of oats, fresh berries, and almond butter.',
            ingredients: ['Oats', 'Blueberries', 'Almonds', 'Honey']
          },
          { 
            type: 'lunch', 
            name: 'Nutrient-Dense Salad', 
            calories: 450, 
            protein: 30,
            carbs: 20,
            fat: 25,
            description: 'Fresh kale and quinoa salad with grilled chicken and lemon vinaigrette.',
            ingredients: ['Kale', 'Quinoa', 'Chicken', 'Olive Oil', 'Lemon']
          },
          { 
            type: 'dinner', 
            name: 'Balanced Protein Plate', 
            calories: 600, 
            protein: 40,
            carbs: 50,
            fat: 15,
            description: 'Grilled salmon served with steamed asparagus and roasted sweet potatoes.',
            ingredients: ['Salmon', 'Asparagus', 'Sweet Potato', 'Herbs']
          }
        ],
        generatedBy: 'ai'
      });
      plans.push(plan);
    }
    
    res.status(201).json(plans);
  });

  // Workouts
  app.get(api.workouts.list.path, isAuthenticated, async (req, res) => {
    const userId = (req.user as any).claims.sub;
    const workouts = await storage.getWorkouts(userId);
    res.json(workouts);
  });

  app.post(api.workouts.create.path, isAuthenticated, async (req, res) => {
    const userId = (req.user as any).claims.sub;
    const input = api.workouts.create.input.parse(req.body);
    const workout = await storage.createWorkout({ ...input, userId });
    res.status(201).json(workout);
  });

  app.post(api.workouts.complete.path, isAuthenticated, async (req, res) => {
    const workout = await storage.completeWorkout(Number(req.params.id));
    if (!workout) return res.status(404).json({ message: "Workout not found" });
    res.json(workout);
  });

  // Progress
  app.get(api.progress.list.path, isAuthenticated, async (req, res) => {
    const userId = (req.user as any).claims.sub;
    const logs = await storage.getProgressLogs(userId);
    res.json(logs);
  });

  app.post(api.progress.log.path, isAuthenticated, async (req, res) => {
    const userId = (req.user as any).claims.sub;
    const input = api.progress.log.input.parse(req.body);
    const log = await storage.logProgress({ ...input, userId });
    res.status(201).json(log);
  });

  // Daily Logs
  app.get(api.dailyLogs.get.path, isAuthenticated, async (req, res) => {
    const userId = (req.user as any).claims.sub;
    const log = await storage.getDailyLog(userId, new Date());
    res.json(log || { caloriesConsumed: 0, waterIntake: 0, steps: 0, sleepHours: 0 });
  });

  app.patch(api.dailyLogs.update.path, isAuthenticated, async (req, res) => {
    const userId = (req.user as any).claims.sub;
    const input = api.dailyLogs.update.input.parse(req.body);
    const log = await storage.upsertDailyLog(userId, input);
    res.json(log);
  });

  return httpServer;
}
