import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import type { 
  InsertUserProfile, 
  InsertDailyLog, 
  InsertProgressLog,
  InsertWorkout,
  InsertMealPlan
} from "@shared/schema";

// === PROFILE HOOKS ===

export function useProfile() {
  return useQuery({
    queryKey: [api.profile.get.path],
    queryFn: async () => {
      const res = await fetch(api.profile.get.path, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch profile");
      return api.profile.get.responses[200].parse(await res.json());
    },
  });
}

export function useCreateProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertUserProfile) => {
      const res = await fetch(api.profile.create.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create profile");
      return api.profile.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.profile.get.path] });
    },
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: Partial<InsertUserProfile>) => {
      const res = await fetch(api.profile.update.path, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to update profile");
      return api.profile.update.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.profile.get.path] });
    },
  });
}

// === DAILY LOGS HOOKS ===

export function useDailyLog() {
  return useQuery({
    queryKey: [api.dailyLogs.get.path],
    queryFn: async () => {
      const res = await fetch(api.dailyLogs.get.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch daily logs");
      return api.dailyLogs.get.responses[200].parse(await res.json());
    },
  });
}

export function useUpdateDailyLog() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: Partial<InsertDailyLog>) => {
      const res = await fetch(api.dailyLogs.update.path, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to update daily log");
      return api.dailyLogs.update.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.dailyLogs.get.path] });
    },
  });
}

// === PROGRESS HOOKS ===

export function useProgressLogs() {
  return useQuery({
    queryKey: [api.progress.list.path],
    queryFn: async () => {
      const res = await fetch(api.progress.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch progress logs");
      return api.progress.list.responses[200].parse(await res.json());
    },
  });
}

export function useLogProgress() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertProgressLog) => {
      const res = await fetch(api.progress.log.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to log progress");
      return api.progress.log.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.progress.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.profile.get.path] }); // Profile has current weight
    },
  });
}

// === MEAL PLANS HOOKS ===

export function useMealPlans() {
  return useQuery({
    queryKey: [api.mealPlans.list.path],
    queryFn: async () => {
      const res = await fetch(api.mealPlans.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch meal plans");
      return api.mealPlans.list.responses[200].parse(await res.json());
    },
  });
}

export function useGenerateMealPlan() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: { days: number; preferences?: string }) => {
      const res = await fetch(api.mealPlans.generate.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to generate meal plan");
      return api.mealPlans.generate.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.mealPlans.list.path] });
    },
  });
}

// === WORKOUTS HOOKS ===

export function useWorkouts() {
  return useQuery({
    queryKey: [api.workouts.list.path],
    queryFn: async () => {
      const res = await fetch(api.workouts.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch workouts");
      return api.workouts.list.responses[200].parse(await res.json());
    },
  });
}

export function useCompleteWorkout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.workouts.complete.path, { id });
      const res = await fetch(url, { method: "POST", credentials: "include" });
      if (!res.ok) throw new Error("Failed to complete workout");
      return api.workouts.complete.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.workouts.list.path] });
    },
  });
}
