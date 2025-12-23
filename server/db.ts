import { and, desc, eq, gte, lte } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  ExerciseSession,
  InsertSessionFeedback,
  InsertUser,
  Resource,
  SessionFeedback,
  StressEntry,
  UserProgress,
  exerciseSessions,
  resources,
  sessionFeedback,
  stressEntries,
  userProgress,
  users,
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

/**
 * Stress Entry Queries
 */
export async function createStressEntry(
  userId: number,
  stressLevel: number,
  notes?: string
): Promise<StressEntry> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(stressEntries).values({
    userId,
    stressLevel,
    notes: notes || null,
    loggedAt: new Date(),
  });

  const entries = await db
    .select()
    .from(stressEntries)
    .where(eq(stressEntries.userId, userId))
    .orderBy((t) => desc(t.createdAt))
    .limit(1);

  return entries[0]!;
}

export async function getUserStressHistory(
  userId: number,
  limit: number = 30
): Promise<StressEntry[]> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db
    .select()
    .from(stressEntries)
    .where(eq(stressEntries.userId, userId))
    .orderBy((t) => desc(t.loggedAt))
    .limit(limit);
}

export async function getStressEntryByDate(
  userId: number,
  date: Date
): Promise<StressEntry | undefined> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const startOfDay = new Date(date);
  startOfDay.setHours(0, 0, 0, 0);
  const endOfDay = new Date(date);
  endOfDay.setHours(23, 59, 59, 999);

  const entries = await db
    .select()
    .from(stressEntries)
    .where(
      and(
        eq(stressEntries.userId, userId),
        gte(stressEntries.loggedAt, startOfDay),
        lte(stressEntries.loggedAt, endOfDay)
      )
    )
    .limit(1);

  return entries[0];
}

/**
 * Resource Queries
 */
export async function getAllResources(): Promise<Resource[]> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.select().from(resources);
}

export async function getResourcesByCategory(category: string): Promise<Resource[]> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db
    .select()
    .from(resources)
    .where(eq(resources.category, category));
}

/**
 * User Progress Queries
 */
export async function trackResourceCompletion(
  userId: number,
  resourceId: number,
  rating?: number,
  notes?: string
): Promise<UserProgress> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(userProgress).values({
    userId,
    resourceId,
    rating: rating || null,
    notes: notes || null,
  });

  const result = await db
    .select()
    .from(userProgress)
    .where(and(eq(userProgress.userId, userId), eq(userProgress.resourceId, resourceId)))
    .orderBy((t) => desc(t.createdAt))
    .limit(1);

  return result[0]!;
}

export async function getUserCompletedResources(userId: number): Promise<UserProgress[]> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db
    .select()
    .from(userProgress)
    .where(eq(userProgress.userId, userId))
    .orderBy((t) => desc(t.completedAt));
}

export async function getCompletionStreak(userId: number): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const entries = await db
    .select()
    .from(stressEntries)
    .where(eq(stressEntries.userId, userId))
    .orderBy((t) => desc(t.loggedAt));

  if (entries.length === 0) return 0;

  let streak = 0;
  let currentDate = new Date();
  currentDate.setHours(0, 0, 0, 0);

  for (const entry of entries) {
    const entryDate = new Date(entry.loggedAt);
    entryDate.setHours(0, 0, 0, 0);

    const daysDiff = Math.floor(
      (currentDate.getTime() - entryDate.getTime()) / (1000 * 60 * 60 * 24)
    );

    if (daysDiff === streak) {
      streak++;
      currentDate.setDate(currentDate.getDate() - 1);
    } else {
      break;
    }
  }

  return streak;
}


export async function startExerciseSession(userId: number, resourceId: number): Promise<ExerciseSession> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(exerciseSessions).values({
    userId,
    resourceId,
    startTime: new Date(),
    completed: 0,
  });

  const sessions = await db
    .select()
    .from(exerciseSessions)
    .where(eq(exerciseSessions.userId, userId))
    .orderBy((t) => desc(t.createdAt))
    .limit(1);

  return sessions[0]!;
}

export async function endExerciseSession(sessionId: number, completed: boolean): Promise<ExerciseSession> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const session = await db
    .select()
    .from(exerciseSessions)
    .where(eq(exerciseSessions.id, sessionId))
    .limit(1);

  if (session.length === 0) throw new Error("Session not found");

  const startTime = new Date(session[0].startTime);
  const endTime = new Date();
  const actualDuration = Math.floor((endTime.getTime() - startTime.getTime()) / 1000);

  await db
    .update(exerciseSessions)
    .set({
      endTime,
      actualDuration,
      completed: completed ? 1 : 0,
    })
    .where(eq(exerciseSessions.id, sessionId));

  const updated = await db
    .select()
    .from(exerciseSessions)
    .where(eq(exerciseSessions.id, sessionId))
    .limit(1);

  return updated[0]!;
}

export async function getUserSessions(userId: number, limit: number = 30): Promise<ExerciseSession[]> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db
    .select()
    .from(exerciseSessions)
    .where(eq(exerciseSessions.userId, userId))
    .orderBy((t) => desc(t.createdAt))
    .limit(limit);
}

export async function getCompletedSessions(userId: number, limit: number = 30): Promise<ExerciseSession[]> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db
    .select()
    .from(exerciseSessions)
    .where(and(eq(exerciseSessions.userId, userId), eq(exerciseSessions.completed, 1)))
    .orderBy((t) => desc(t.createdAt))
    .limit(limit);
}

export async function submitSessionFeedback(sessionId: number, userId: number, reliefRating?: number, feedbackNote?: string): Promise<SessionFeedback> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(sessionFeedback).values({
    sessionId,
    userId,
    reliefRating: reliefRating || null,
    feedbackNote: feedbackNote || null,
  });

  const feedback = await db
    .select()
    .from(sessionFeedback)
    .where(eq(sessionFeedback.sessionId, sessionId))
    .limit(1);

  return feedback[0]!;
}

export async function getSessionFeedback(sessionId: number): Promise<SessionFeedback | undefined> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const feedback = await db
    .select()
    .from(sessionFeedback)
    .where(eq(sessionFeedback.sessionId, sessionId))
    .limit(1);

  return feedback[0];
}
