import { z } from "zod";
import {
  createStressEntry,
  endExerciseSession,
  getAllResources,
  getCompletedSessions,
  getCompletionStreak,
  getResourcesByCategory,
  getSessionFeedback,
  getStressEntryByDate,
  getUserCompletedResources,
  getUserSessions,
  getUserStressHistory,
  startExerciseSession,
  submitSessionFeedback,
  trackResourceCompletion,
} from "./db";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  stress: router({
    log: protectedProcedure
      .input(
        z.object({
          stressLevel: z.number().min(1).max(10),
          notes: z.string().optional(),
          date: z.date().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const entry = await createStressEntry(
          ctx.user.id,
          input.stressLevel,
          input.notes
        );
        return entry;
      }),

    history: protectedProcedure
      .input(
        z.object({
          limit: z.number().default(30),
        })
      )
      .query(async ({ ctx, input }) => {
        return getUserStressHistory(ctx.user.id, input.limit);
      }),

    today: protectedProcedure.query(async ({ ctx }) => {
      const today = new Date();
      return getStressEntryByDate(ctx.user.id, today);
    }),

    streak: protectedProcedure.query(async ({ ctx }) => {
      return getCompletionStreak(ctx.user.id);
    }),
  }),

  resources: router({
    list: publicProcedure.query(async () => {
      return getAllResources();
    }),

    byCategory: publicProcedure
      .input(z.object({ category: z.string() }))
      .query(async ({ input }) => {
        return getResourcesByCategory(input.category);
      }),

    recommend: protectedProcedure.query(async ({ ctx }) => {
      const history = await getUserStressHistory(ctx.user.id, 1);
      const latestStress = history[0]?.stressLevel || 5;

      // Recommendation logic
      let recommendedCategories: string[] = [];
      if (latestStress >= 8) {
        recommendedCategories = ["Breathing", "Meditation", "Anxiety"];
      } else if (latestStress >= 6) {
        recommendedCategories = ["Meditation", "Relaxation", "Music"];
      } else if (latestStress >= 4) {
        recommendedCategories = ["Focus", "Mindfulness", "Yoga"];
      } else {
        recommendedCategories = ["Motivation", "Energy", "Focus"];
      }

      const allResources = await getAllResources();
      const recommended = allResources.filter((r) =>
        recommendedCategories.includes(r.category)
      );

      return {
        stressLevel: latestStress,
        recommendedCategories,
        resources: recommended,
      };
    }),
  }),

  progress: router({
    markCompleted: protectedProcedure
      .input(
        z.object({
          resourceId: z.number(),
          rating: z.number().min(1).max(5).optional(),
          notes: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        return trackResourceCompletion(
          ctx.user.id,
          input.resourceId,
          input.rating,
          input.notes
        );
      }),

    completed: protectedProcedure.query(async ({ ctx }) => {
      return getUserCompletedResources(ctx.user.id);
    }),

    analytics: protectedProcedure
      .input(
        z.object({
          days: z.number().default(30),
        })
      )
      .query(async ({ ctx, input }) => {
        const history = await getUserStressHistory(ctx.user.id, input.days);
        const completed = await getUserCompletedResources(ctx.user.id);
        const streak = await getCompletionStreak(ctx.user.id);

        // Calculate average stress
        const avgStress =
          history.length > 0
            ? Math.round(
                history.reduce((sum, e) => sum + e.stressLevel, 0) / history.length
              )
            : 0;

        // Group completed resources by category
        const categoryStats: Record<string, number> = {};
        for (const progress of completed) {
          const resource = await getAllResources().then((r) =>
            r.find((x) => x.id === progress.resourceId)
          );
          if (resource) {
            categoryStats[resource.category] = (categoryStats[resource.category] || 0) + 1;
          }
        }

        return {
          stressHistory: history,
          averageStress: avgStress,
          completedCount: completed.length,
          streak,
          categoryStats,
        };
      }),
  }),

  sessions: router({
    start: protectedProcedure
      .input(
        z.object({
          resourceId: z.number(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        return startExerciseSession(ctx.user.id, input.resourceId);
      }),

    end: protectedProcedure
      .input(
        z.object({
          sessionId: z.number(),
          completed: z.boolean(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        return endExerciseSession(input.sessionId, input.completed);
      }),

    list: protectedProcedure
      .input(
        z.object({
          limit: z.number().default(30),
        })
      )
      .query(async ({ ctx, input }) => {
        return getUserSessions(ctx.user.id, input.limit);
      }),

    completed: protectedProcedure
      .input(
        z.object({
          limit: z.number().default(30),
        })
      )
      .query(async ({ ctx, input }) => {
        return getCompletedSessions(ctx.user.id, input.limit);
      }),
  }),

  feedback: router({
    submit: protectedProcedure
      .input(
        z.object({
          sessionId: z.number(),
          reliefRating: z.number().min(1).max(5).optional(),
          feedbackNote: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        return submitSessionFeedback(
          input.sessionId,
          ctx.user.id,
          input.reliefRating,
          input.feedbackNote
        );
      }),

    get: protectedProcedure
      .input(
        z.object({
          sessionId: z.number(),
        })
      )
      .query(async ({ input }) => {
        return getSessionFeedback(input.sessionId);
      }),
  }),
});

export type AppRouter = typeof appRouter;
