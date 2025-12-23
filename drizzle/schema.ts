import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, tinyint } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Stress Entry Schema
 * Stores daily stress level logs for each user
 */
export const stressEntries = mysqlTable("stressEntries", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id),
  stressLevel: int("stressLevel").notNull(), // 1-10 scale
  notes: text("notes"), // Optional user notes
  loggedAt: timestamp("loggedAt").defaultNow().notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type StressEntry = typeof stressEntries.$inferSelect;
export type InsertStressEntry = typeof stressEntries.$inferInsert;

/**
 * Relaxation Resource Schema
 * Stores available relaxation content (videos, audio, text)
 */
export const resources = mysqlTable("resources", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  type: mysqlEnum("type", ["video", "audio", "text"]).notNull(),
  url: varchar("url", { length: 500 }),
  category: varchar("category", { length: 100 }).notNull(), // e.g., 'Breathing', 'Meditation', 'Sleep', 'Focus'
  duration: int("duration"), // Duration in seconds
  recommendedForStressLevels: varchar("recommendedForStressLevels", { length: 255 }).notNull(), // JSON array of stress levels: "[1,2,3]" or "[8,9,10]"
  imageUrl: varchar("imageUrl", { length: 500 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Resource = typeof resources.$inferSelect;
export type InsertResource = typeof resources.$inferInsert;

/**
 * User Progress Schema
 * Tracks user's engagement with resources and overall progress
 */
export const userProgress = mysqlTable("userProgress", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id),
  resourceId: int("resourceId").notNull().references(() => resources.id),
  completedAt: timestamp("completedAt").defaultNow().notNull(),
  rating: int("rating"), // 1-5 star rating
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type UserProgress = typeof userProgress.$inferSelect;
export type InsertUserProgress = typeof userProgress.$inferInsert;

/**
 * Exercise Session Schema
 * Tracks user sessions when they complete exercises
 */
export const exerciseSessions = mysqlTable("exerciseSessions", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id),
  resourceId: int("resourceId").notNull().references(() => resources.id),
  startTime: timestamp("startTime").notNull(),
  endTime: timestamp("endTime"),
  actualDuration: int("actualDuration"), // Duration in seconds
  completed: tinyint("completed").default(0).notNull(), // 0 = false, 1 = true
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ExerciseSession = typeof exerciseSessions.$inferSelect;
export type InsertExerciseSession = typeof exerciseSessions.$inferInsert;

/**
 * Session Feedback Schema
 * Stores user feedback after completing an exercise
 */
export const sessionFeedback = mysqlTable("sessionFeedback", {
  id: int("id").autoincrement().primaryKey(),
  sessionId: int("sessionId").notNull().references(() => exerciseSessions.id),
  userId: int("userId").notNull().references(() => users.id),
  reliefRating: int("reliefRating"), // 1-5 scale
  feedbackNote: text("feedbackNote"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type SessionFeedback = typeof sessionFeedback.$inferSelect;
export type InsertSessionFeedback = typeof sessionFeedback.$inferInsert;