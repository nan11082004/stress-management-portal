import { describe, expect, it, vi } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(userId: number): { ctx: TrpcContext } {
  const user: AuthenticatedUser = {
    id: userId,
    openId: `test-user-${userId}`,
    email: `test${userId}@example.com`,
    name: `Test User ${userId}`,
    loginMethod: "test",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  const ctx: TrpcContext = {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: vi.fn(),
    } as TrpcContext["res"],
  };

  return { ctx };
}

describe("Stress Management Procedures", () => {
  describe("stress.log", () => {
    it("should log a stress entry with valid input", async () => {
      const { ctx } = createAuthContext(100);
      const caller = appRouter.createCaller(ctx);

      const result = await caller.stress.log({
        stressLevel: 7,
        notes: "Had a stressful meeting",
      });

      expect(result).toBeDefined();
      expect(result.stressLevel).toBe(7);
      expect(result.notes).toBe("Had a stressful meeting");
      expect(result.userId).toBe(100);
    });

    it("should reject stress levels below 1", async () => {
      const { ctx } = createAuthContext(101);
      const caller = appRouter.createCaller(ctx);

      await expect(
        caller.stress.log({
          stressLevel: 0,
        })
      ).rejects.toThrow();
    });

    it("should reject stress levels above 10", async () => {
      const { ctx } = createAuthContext(102);
      const caller = appRouter.createCaller(ctx);

      await expect(
        caller.stress.log({
          stressLevel: 11,
        })
      ).rejects.toThrow();
    });
  });

  describe("stress.history", () => {
    it("should return user stress history", async () => {
      const { ctx } = createAuthContext(103);
      const caller = appRouter.createCaller(ctx);

      await caller.stress.log({ stressLevel: 5 });
      await caller.stress.log({ stressLevel: 7 });

      const history = await caller.stress.history({ limit: 10 });

      expect(Array.isArray(history)).toBe(true);
      expect(history.length).toBeGreaterThan(0);
      expect(history[0].userId).toBe(103);
    });

    it("should respect limit parameter", async () => {
      const { ctx } = createAuthContext(104);
      const caller = appRouter.createCaller(ctx);

      for (let i = 0; i < 5; i++) {
        await caller.stress.log({ stressLevel: 5 + i });
      }

      const history = await caller.stress.history({ limit: 2 });
      expect(history.length).toBeLessThanOrEqual(2);
    });
  });

  describe("stress.today", () => {
    it("should return today stress entry if exists", async () => {
      const { ctx } = createAuthContext(105);
      const caller = appRouter.createCaller(ctx);

      await caller.stress.log({ stressLevel: 6 });
      const today = await caller.stress.today();

      expect(today).toBeDefined();
      expect(today?.stressLevel).toBe(6);
    });

    it("should return undefined if no entry for today", async () => {
      const { ctx } = createAuthContext(999);
      const caller = appRouter.createCaller(ctx);

      const today = await caller.stress.today();
      expect(today).toBeUndefined();
    });
  });

  describe("stress.streak", () => {
    it("should calculate streak correctly", async () => {
      const { ctx } = createAuthContext(106);
      const caller = appRouter.createCaller(ctx);

      await caller.stress.log({ stressLevel: 5 });
      const streak = await caller.stress.streak();

      expect(typeof streak).toBe("number");
      expect(streak).toBeGreaterThanOrEqual(0);
    });
  });

  describe("resources.list", () => {
    it("should return list of resources", async () => {
      const { ctx } = createAuthContext(107);
      const caller = appRouter.createCaller(ctx);

      const resources = await caller.resources.list();

      expect(Array.isArray(resources)).toBe(true);
      expect(resources.length).toBeGreaterThan(0);
    });

    it("should return resources with required fields", async () => {
      const { ctx } = createAuthContext(108);
      const caller = appRouter.createCaller(ctx);

      const resources = await caller.resources.list();

      if (resources.length > 0) {
        const resource = resources[0];
        expect(resource.id).toBeDefined();
        expect(resource.title).toBeDefined();
        expect(resource.type).toBeDefined();
        expect(resource.category).toBeDefined();
      }
    });
  });

  describe("resources.recommend", () => {
    it("should recommend resources based on stress level", async () => {
      const { ctx } = createAuthContext(109);
      const caller = appRouter.createCaller(ctx);

      await caller.stress.log({ stressLevel: 9 });
      const recommendations = await caller.resources.recommend();

      expect(recommendations).toBeDefined();
      expect(recommendations.stressLevel).toBe(9);
      expect(Array.isArray(recommendations.recommendedCategories)).toBe(true);
      expect(Array.isArray(recommendations.resources)).toBe(true);
    });

    it("should recommend different categories for low stress", async () => {
      const { ctx } = createAuthContext(110);
      const caller = appRouter.createCaller(ctx);

      await caller.stress.log({ stressLevel: 2 });
      const recommendations = await caller.resources.recommend();

      expect(recommendations.stressLevel).toBe(2);
      expect(recommendations.recommendedCategories).toContain("Motivation");
    });

    it("should recommend different categories for high stress", async () => {
      const { ctx } = createAuthContext(111);
      const caller = appRouter.createCaller(ctx);

      await caller.stress.log({ stressLevel: 9 });
      const recommendations = await caller.resources.recommend();

      expect(recommendations.stressLevel).toBe(9);
      expect(recommendations.recommendedCategories).toContain("Breathing");
    });
  });

  describe("progress.markCompleted", () => {
    it("should mark resource as completed", async () => {
      const { ctx } = createAuthContext(112);
      const caller = appRouter.createCaller(ctx);

      const resources = await caller.resources.list();
      if (resources.length > 0) {
        const resourceId = resources[0].id;
        const result = await caller.progress.markCompleted({
          resourceId,
          rating: 5,
        });

        expect(result).toBeDefined();
        expect(result.resourceId).toBe(resourceId);
        expect(result.userId).toBe(112);
        expect(result.rating).toBe(5);
      }
    });

    it("should allow optional rating", async () => {
      const { ctx } = createAuthContext(113);
      const caller = appRouter.createCaller(ctx);

      const resources = await caller.resources.list();
      if (resources.length > 0) {
        const result = await caller.progress.markCompleted({
          resourceId: resources[0].id,
        });

        expect(result).toBeDefined();
        expect(result.userId).toBe(113);
      }
    });
  });

  describe("progress.completed", () => {
    it("should return list of completed exercises", async () => {
      const { ctx } = createAuthContext(114);
      const caller = appRouter.createCaller(ctx);

      const resources = await caller.resources.list();
      if (resources.length > 0) {
        await caller.progress.markCompleted({
          resourceId: resources[0].id,
        });

        const completed = await caller.progress.completed();
        expect(Array.isArray(completed)).toBe(true);
      }
    });
  });

  describe("progress.analytics", () => {
    it("should return analytics data", async () => {
      const { ctx } = createAuthContext(115);
      const caller = appRouter.createCaller(ctx);

      await caller.stress.log({ stressLevel: 5 });
      await caller.stress.log({ stressLevel: 6 });

      const analytics = await caller.progress.analytics({ days: 30 });

      expect(analytics).toBeDefined();
      expect(Array.isArray(analytics.stressHistory)).toBe(true);
      expect(typeof analytics.averageStress).toBe("number");
      expect(typeof analytics.completedCount).toBe("number");
      expect(typeof analytics.streak).toBe("number");
      expect(typeof analytics.categoryStats).toBe("object");
    });

    it("should calculate average stress correctly", async () => {
      const { ctx } = createAuthContext(116);
      const caller = appRouter.createCaller(ctx);

      await caller.stress.log({ stressLevel: 4 });
      await caller.stress.log({ stressLevel: 6 });

      const analytics = await caller.progress.analytics({ days: 30 });

      expect(analytics.averageStress).toBeGreaterThan(0);
      expect(analytics.averageStress).toBeLessThanOrEqual(10);
    });
  });

  describe("auth.me", () => {
    it("should return current user info", async () => {
      const { ctx } = createAuthContext(117);
      const caller = appRouter.createCaller(ctx);

      const me = await caller.auth.me();

      expect(me).toBeDefined();
      expect(me?.id).toBe(117);
      expect(me?.email).toBe("test117@example.com");
    });
  });

  describe("auth.logout", () => {
    it("should clear session cookie", async () => {
      const { ctx } = createAuthContext(118);
      const caller = appRouter.createCaller(ctx);

      const result = await caller.auth.logout();

      expect(result.success).toBe(true);
      expect(ctx.res.clearCookie).toHaveBeenCalled();
    });
  });
});
