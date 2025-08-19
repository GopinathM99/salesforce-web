import { sql } from "drizzle-orm";
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  boolean,
  pgEnum,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table for Replit Auth
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  role: varchar("role").default("user"), // user, admin
  totalXP: integer("total_xp").default(0),
  studyStreak: integer("study_streak").default(0),
  lastActivityDate: timestamp("last_activity_date"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Enums for questions and challenges
export const difficultyEnum = pgEnum("difficulty", ["easy", "medium", "hard"]);
export const topicEnum = pgEnum("topic", [
  "apex",
  "lwc",
  "triggers",
  "soql",
  "security",
  "flows",
  "admin",
  "integration",
]);

// Questions table
export const questions = pgTable("questions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  content: text("content").notNull(),
  answer: text("answer").notNull(),
  topic: topicEnum("topic").notNull(),
  difficulty: difficultyEnum("difficulty").notNull(),
  xpReward: integer("xp_reward").default(10),
  attemptCount: integer("attempt_count").default(0),
  correctCount: integer("correct_count").default(0),
  createdBy: varchar("created_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Coding challenges table
export const codingChallenges = pgTable("coding_challenges", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description").notNull(),
  problemStatement: text("problem_statement").notNull(),
  starterCode: text("starter_code"),
  solution: text("solution").notNull(),
  testCases: text("test_cases").notNull(), // JSON string
  topic: topicEnum("topic").notNull(),
  difficulty: difficultyEnum("difficulty").notNull(),
  xpReward: integer("xp_reward").default(50),
  estimatedTime: integer("estimated_time_minutes").default(30),
  attemptCount: integer("attempt_count").default(0),
  completionCount: integer("completion_count").default(0),
  createdBy: varchar("created_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// User question attempts
export const userQuestionAttempts = pgTable("user_question_attempts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  questionId: varchar("question_id").references(() => questions.id).notNull(),
  isCorrect: boolean("is_correct").notNull(),
  timeSpent: integer("time_spent_seconds"),
  attemptedAt: timestamp("attempted_at").defaultNow(),
});

// User coding challenge attempts
export const userChallengeAttempts = pgTable("user_challenge_attempts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  challengeId: varchar("challenge_id").references(() => codingChallenges.id).notNull(),
  submittedCode: text("submitted_code").notNull(),
  isCompleted: boolean("is_completed").notNull(),
  testsPassed: integer("tests_passed").default(0),
  totalTests: integer("total_tests").default(0),
  timeSpent: integer("time_spent_seconds"),
  xpEarned: integer("xp_earned").default(0),
  attemptedAt: timestamp("attempted_at").defaultNow(),
});

// User bookmarks
export const userBookmarks = pgTable("user_bookmarks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  questionId: varchar("question_id").references(() => questions.id),
  challengeId: varchar("challenge_id").references(() => codingChallenges.id),
  createdAt: timestamp("created_at").defaultNow(),
});

// User achievements
export const userAchievements = pgTable("user_achievements", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  achievementType: varchar("achievement_type").notNull(), // "week_warrior", "apex_apprentice", etc.
  achievementName: varchar("achievement_name").notNull(),
  description: text("description"),
  xpReward: integer("xp_reward").default(0),
  earnedAt: timestamp("earned_at").defaultNow(),
});

// User progress tracking
export const userProgress = pgTable("user_progress", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  topic: topicEnum("topic").notNull(),
  questionsCompleted: integer("questions_completed").default(0),
  challengesCompleted: integer("challenges_completed").default(0),
  totalXP: integer("total_xp").default(0),
  accuracyRate: integer("accuracy_rate").default(0), // percentage
  lastActivityDate: timestamp("last_activity_date"),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  questionAttempts: many(userQuestionAttempts),
  challengeAttempts: many(userChallengeAttempts),
  bookmarks: many(userBookmarks),
  achievements: many(userAchievements),
  progress: many(userProgress),
  createdQuestions: many(questions),
  createdChallenges: many(codingChallenges),
}));

export const questionsRelations = relations(questions, ({ one, many }) => ({
  creator: one(users, {
    fields: [questions.createdBy],
    references: [users.id],
  }),
  attempts: many(userQuestionAttempts),
  bookmarks: many(userBookmarks),
}));

export const codingChallengesRelations = relations(codingChallenges, ({ one, many }) => ({
  creator: one(users, {
    fields: [codingChallenges.createdBy],
    references: [users.id],
  }),
  attempts: many(userChallengeAttempts),
  bookmarks: many(userBookmarks),
}));

export const userQuestionAttemptsRelations = relations(userQuestionAttempts, ({ one }) => ({
  user: one(users, {
    fields: [userQuestionAttempts.userId],
    references: [users.id],
  }),
  question: one(questions, {
    fields: [userQuestionAttempts.questionId],
    references: [questions.id],
  }),
}));

export const userChallengeAttemptsRelations = relations(userChallengeAttempts, ({ one }) => ({
  user: one(users, {
    fields: [userChallengeAttempts.userId],
    references: [users.id],
  }),
  challenge: one(codingChallenges, {
    fields: [userChallengeAttempts.challengeId],
    references: [codingChallenges.id],
  }),
}));

export const userBookmarksRelations = relations(userBookmarks, ({ one }) => ({
  user: one(users, {
    fields: [userBookmarks.userId],
    references: [users.id],
  }),
  question: one(questions, {
    fields: [userBookmarks.questionId],
    references: [questions.id],
  }),
  challenge: one(codingChallenges, {
    fields: [userBookmarks.challengeId],
    references: [codingChallenges.id],
  }),
}));

export const userAchievementsRelations = relations(userAchievements, ({ one }) => ({
  user: one(users, {
    fields: [userAchievements.userId],
    references: [users.id],
  }),
}));

export const userProgressRelations = relations(userProgress, ({ one }) => ({
  user: one(users, {
    fields: [userProgress.userId],
    references: [users.id],
  }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertQuestionSchema = createInsertSchema(questions).omit({
  id: true,
  attemptCount: true,
  correctCount: true,
  createdAt: true,
  updatedAt: true,
});

export const insertCodingChallengeSchema = createInsertSchema(codingChallenges).omit({
  id: true,
  attemptCount: true,
  completionCount: true,
  createdAt: true,
  updatedAt: true,
});

export const insertUserQuestionAttemptSchema = createInsertSchema(userQuestionAttempts).omit({
  id: true,
  attemptedAt: true,
});

export const insertUserChallengeAttemptSchema = createInsertSchema(userChallengeAttempts).omit({
  id: true,
  attemptedAt: true,
});

export const insertUserBookmarkSchema = createInsertSchema(userBookmarks).omit({
  id: true,
  createdAt: true,
});

export const insertUserAchievementSchema = createInsertSchema(userAchievements).omit({
  id: true,
  earnedAt: true,
});

export const insertUserProgressSchema = createInsertSchema(userProgress).omit({
  id: true,
  updatedAt: true,
});

// Types
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
export type InsertQuestion = z.infer<typeof insertQuestionSchema>;
export type Question = typeof questions.$inferSelect;
export type InsertCodingChallenge = z.infer<typeof insertCodingChallengeSchema>;
export type CodingChallenge = typeof codingChallenges.$inferSelect;
export type InsertUserQuestionAttempt = z.infer<typeof insertUserQuestionAttemptSchema>;
export type UserQuestionAttempt = typeof userQuestionAttempts.$inferSelect;
export type InsertUserChallengeAttempt = z.infer<typeof insertUserChallengeAttemptSchema>;
export type UserChallengeAttempt = typeof userChallengeAttempts.$inferSelect;
export type InsertUserBookmark = z.infer<typeof insertUserBookmarkSchema>;
export type UserBookmark = typeof userBookmarks.$inferSelect;
export type InsertUserAchievement = z.infer<typeof insertUserAchievementSchema>;
export type UserAchievement = typeof userAchievements.$inferSelect;
export type InsertUserProgress = z.infer<typeof insertUserProgressSchema>;
export type UserProgress = typeof userProgress.$inferSelect;
