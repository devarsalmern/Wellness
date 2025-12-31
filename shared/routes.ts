import { z } from 'zod';
import { 
  insertUserProfileSchema, 
  insertMealPlanSchema, 
  insertWorkoutSchema, 
  insertProgressLogSchema,
  insertDailyLogSchema,
  userProfiles,
  mealPlans,
  workouts,
  progressLogs,
  dailyLogs
} from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
  unauthorized: z.object({
    message: z.string(),
  })
};

export const api = {
  profile: {
    get: {
      method: 'GET' as const,
      path: '/api/profile',
      responses: {
        200: z.custom<typeof userProfiles.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/profile',
      input: insertUserProfileSchema,
      responses: {
        201: z.custom<typeof userProfiles.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/profile',
      input: insertUserProfileSchema.partial(),
      responses: {
        200: z.custom<typeof userProfiles.$inferSelect>(),
        400: errorSchemas.validation,
      },
    }
  },
  mealPlans: {
    list: {
      method: 'GET' as const,
      path: '/api/meal-plans',
      responses: {
        200: z.array(z.custom<typeof mealPlans.$inferSelect>()),
      },
    },
    generate: {
      method: 'POST' as const,
      path: '/api/meal-plans/generate',
      input: z.object({
        days: z.number().min(1).max(7).default(1),
        preferences: z.string().optional(),
      }),
      responses: {
        201: z.array(z.custom<typeof mealPlans.$inferSelect>()),
      }
    }
  },
  workouts: {
    list: {
      method: 'GET' as const,
      path: '/api/workouts',
      responses: {
        200: z.array(z.custom<typeof workouts.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/workouts',
      input: insertWorkoutSchema,
      responses: {
        201: z.custom<typeof workouts.$inferSelect>(),
      }
    },
    complete: {
      method: 'POST' as const,
      path: '/api/workouts/:id/complete',
      responses: {
        200: z.custom<typeof workouts.$inferSelect>(),
      }
    }
  },
  progress: {
    list: {
      method: 'GET' as const,
      path: '/api/progress',
      responses: {
        200: z.array(z.custom<typeof progressLogs.$inferSelect>()),
      },
    },
    log: {
      method: 'POST' as const,
      path: '/api/progress',
      input: insertProgressLogSchema,
      responses: {
        201: z.custom<typeof progressLogs.$inferSelect>(),
      }
    }
  },
  dailyLogs: {
    get: {
      method: 'GET' as const,
      path: '/api/daily-logs/today',
      responses: {
        200: z.custom<typeof dailyLogs.$inferSelect>(),
      }
    },
    update: {
      method: 'PATCH' as const,
      path: '/api/daily-logs/today',
      input: insertDailyLogSchema.partial(),
      responses: {
        200: z.custom<typeof dailyLogs.$inferSelect>(),
      }
    }
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
