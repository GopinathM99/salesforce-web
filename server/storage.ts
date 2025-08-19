import {
  users,
  questions,
  codingChallenges,
  userQuestionAttempts,
  userChallengeAttempts,
  userBookmarks,
  userAchievements,
  userProgress,
  type User,
  type UpsertUser,
  type Question,
  type InsertQuestion,
  type CodingChallenge,
  type InsertCodingChallenge,
  type UserQuestionAttempt,
  type InsertUserQuestionAttempt,
  type UserChallengeAttempt,
  type InsertUserChallengeAttempt,
  type UserBookmark,
  type InsertUserBookmark,
  type UserAchievement,
  type InsertUserAchievement,
  type UserProgress,
  type InsertUserProgress,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, sql, count, avg } from "drizzle-orm";

export interface IStorage {
  // User operations (mandatory for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Question operations
  getAllQuestions(filters?: { topic?: string; difficulty?: string; limit?: number; offset?: number }): Promise<Question[]>;
  getQuestion(id: string): Promise<Question | undefined>;
  createQuestion(question: InsertQuestion): Promise<Question>;
  updateQuestion(id: string, question: Partial<InsertQuestion>): Promise<Question>;
  deleteQuestion(id: string): Promise<boolean>;
  
  // Coding challenge operations
  getAllCodingChallenges(filters?: { topic?: string; difficulty?: string; limit?: number; offset?: number }): Promise<CodingChallenge[]>;
  getCodingChallenge(id: string): Promise<CodingChallenge | undefined>;
  createCodingChallenge(challenge: InsertCodingChallenge): Promise<CodingChallenge>;
  updateCodingChallenge(id: string, challenge: Partial<InsertCodingChallenge>): Promise<CodingChallenge>;
  deleteCodingChallenge(id: string): Promise<boolean>;
  
  // User attempt operations
  recordQuestionAttempt(attempt: InsertUserQuestionAttempt): Promise<UserQuestionAttempt>;
  recordChallengeAttempt(attempt: InsertUserChallengeAttempt): Promise<UserChallengeAttempt>;
  getUserQuestionAttempts(userId: string, questionId?: string): Promise<UserQuestionAttempt[]>;
  getUserChallengeAttempts(userId: string, challengeId?: string): Promise<UserChallengeAttempt[]>;
  
  // Bookmark operations
  getUserBookmarks(userId: string): Promise<UserBookmark[]>;
  addBookmark(bookmark: InsertUserBookmark): Promise<UserBookmark>;
  removeBookmark(userId: string, questionId?: string, challengeId?: string): Promise<boolean>;
  
  // Achievement operations
  getUserAchievements(userId: string): Promise<UserAchievement[]>;
  awardAchievement(achievement: InsertUserAchievement): Promise<UserAchievement>;
  
  // Progress operations
  getUserProgress(userId: string): Promise<UserProgress[]>;
  updateUserProgress(progress: InsertUserProgress): Promise<UserProgress>;
  getUserStats(userId: string): Promise<any>;
  getLeaderboard(limit?: number): Promise<any[]>;
  
  // Admin operations
  getAdminStats(): Promise<any>;
  searchQuestions(query: string): Promise<Question[]>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Question operations
  async getAllQuestions(filters?: { topic?: string; difficulty?: string; limit?: number; offset?: number }): Promise<Question[]> {
    const conditions = [];
    
    if (filters?.topic) {
      conditions.push(eq(questions.topic, filters.topic as any));
    }
    
    if (filters?.difficulty) {
      conditions.push(eq(questions.difficulty, filters.difficulty as any));
    }
    
    const query = db
      .select()
      .from(questions)
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(questions.createdAt))
      .limit(filters?.limit || 50)
      .offset(filters?.offset || 0);
    
    return await query;
  }

  async getQuestion(id: string): Promise<Question | undefined> {
    const [question] = await db.select().from(questions).where(eq(questions.id, id));
    return question;
  }

  async createQuestion(question: InsertQuestion): Promise<Question> {
    const [newQuestion] = await db.insert(questions).values(question).returning();
    return newQuestion;
  }

  async updateQuestion(id: string, question: Partial<InsertQuestion>): Promise<Question> {
    const [updatedQuestion] = await db
      .update(questions)
      .set({ ...question, updatedAt: new Date() })
      .where(eq(questions.id, id))
      .returning();
    return updatedQuestion;
  }

  async deleteQuestion(id: string): Promise<boolean> {
    const result = await db.delete(questions).where(eq(questions.id, id));
    return (result.rowCount || 0) > 0;
  }

  // Coding challenge operations
  async getAllCodingChallenges(filters?: { topic?: string; difficulty?: string; limit?: number; offset?: number }): Promise<CodingChallenge[]> {
    const conditions = [];
    
    if (filters?.topic) {
      conditions.push(eq(codingChallenges.topic, filters.topic as any));
    }
    
    if (filters?.difficulty) {
      conditions.push(eq(codingChallenges.difficulty, filters.difficulty as any));
    }
    
    const query = db
      .select()
      .from(codingChallenges)
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(codingChallenges.createdAt))
      .limit(filters?.limit || 50)
      .offset(filters?.offset || 0);
    
    return await query;
  }

  async getCodingChallenge(id: string): Promise<CodingChallenge | undefined> {
    const [challenge] = await db.select().from(codingChallenges).where(eq(codingChallenges.id, id));
    return challenge;
  }

  async createCodingChallenge(challenge: InsertCodingChallenge): Promise<CodingChallenge> {
    const [newChallenge] = await db.insert(codingChallenges).values(challenge).returning();
    return newChallenge;
  }

  async updateCodingChallenge(id: string, challenge: Partial<InsertCodingChallenge>): Promise<CodingChallenge> {
    const [updatedChallenge] = await db
      .update(codingChallenges)
      .set({ ...challenge, updatedAt: new Date() })
      .where(eq(codingChallenges.id, id))
      .returning();
    return updatedChallenge;
  }

  async deleteCodingChallenge(id: string): Promise<boolean> {
    const result = await db.delete(codingChallenges).where(eq(codingChallenges.id, id));
    return (result.rowCount || 0) > 0;
  }

  // User attempt operations
  async recordQuestionAttempt(attempt: InsertUserQuestionAttempt): Promise<UserQuestionAttempt> {
    const [newAttempt] = await db.insert(userQuestionAttempts).values(attempt).returning();
    
    // Update question stats
    await db
      .update(questions)
      .set({
        attemptCount: sql`${questions.attemptCount} + 1`,
        correctCount: attempt.isCorrect ? sql`${questions.correctCount} + 1` : questions.correctCount,
      })
      .where(eq(questions.id, attempt.questionId));
    
    return newAttempt;
  }

  async recordChallengeAttempt(attempt: InsertUserChallengeAttempt): Promise<UserChallengeAttempt> {
    const [newAttempt] = await db.insert(userChallengeAttempts).values(attempt).returning();
    
    // Update challenge stats
    await db
      .update(codingChallenges)
      .set({
        attemptCount: sql`${codingChallenges.attemptCount} + 1`,
        completionCount: attempt.isCompleted ? sql`${codingChallenges.completionCount} + 1` : codingChallenges.completionCount,
      })
      .where(eq(codingChallenges.id, attempt.challengeId));
    
    return newAttempt;
  }

  async getUserQuestionAttempts(userId: string, questionId?: string): Promise<UserQuestionAttempt[]> {
    const conditions = [eq(userQuestionAttempts.userId, userId)];
    
    if (questionId) {
      conditions.push(eq(userQuestionAttempts.questionId, questionId));
    }
    
    return await db
      .select()
      .from(userQuestionAttempts)
      .where(and(...conditions))
      .orderBy(desc(userQuestionAttempts.attemptedAt));
  }

  async getUserChallengeAttempts(userId: string, challengeId?: string): Promise<UserChallengeAttempt[]> {
    const conditions = [eq(userChallengeAttempts.userId, userId)];
    
    if (challengeId) {
      conditions.push(eq(userChallengeAttempts.challengeId, challengeId));
    }
    
    return await db
      .select()
      .from(userChallengeAttempts)
      .where(and(...conditions))
      .orderBy(desc(userChallengeAttempts.attemptedAt));
  }

  // Bookmark operations
  async getUserBookmarks(userId: string): Promise<UserBookmark[]> {
    return await db.select().from(userBookmarks).where(eq(userBookmarks.userId, userId)).orderBy(desc(userBookmarks.createdAt));
  }

  async addBookmark(bookmark: InsertUserBookmark): Promise<UserBookmark> {
    const [newBookmark] = await db.insert(userBookmarks).values(bookmark).returning();
    return newBookmark;
  }

  async removeBookmark(userId: string, questionId?: string, challengeId?: string): Promise<boolean> {
    const conditions = [eq(userBookmarks.userId, userId)];
    
    if (questionId) {
      conditions.push(eq(userBookmarks.questionId, questionId));
    }
    
    if (challengeId) {
      conditions.push(eq(userBookmarks.challengeId, challengeId));
    }
    
    const result = await db.delete(userBookmarks).where(and(...conditions));
    return (result.rowCount || 0) > 0;
  }

  // Achievement operations
  async getUserAchievements(userId: string): Promise<UserAchievement[]> {
    return await db.select().from(userAchievements).where(eq(userAchievements.userId, userId)).orderBy(desc(userAchievements.earnedAt));
  }

  async awardAchievement(achievement: InsertUserAchievement): Promise<UserAchievement> {
    const [newAchievement] = await db.insert(userAchievements).values(achievement).returning();
    
    // Update user's total XP
    if (achievement.xpReward && achievement.xpReward > 0) {
      await db
        .update(users)
        .set({
          totalXP: sql`${users.totalXP} + ${achievement.xpReward}`,
        })
        .where(eq(users.id, achievement.userId));
    }
    
    return newAchievement;
  }

  // Progress operations
  async getUserProgress(userId: string): Promise<UserProgress[]> {
    return await db.select().from(userProgress).where(eq(userProgress.userId, userId));
  }

  async updateUserProgress(progress: InsertUserProgress): Promise<UserProgress> {
    const [existingProgress] = await db
      .select()
      .from(userProgress)
      .where(and(eq(userProgress.userId, progress.userId), eq(userProgress.topic, progress.topic)));
    
    if (existingProgress) {
      const [updatedProgress] = await db
        .update(userProgress)
        .set({ ...progress, updatedAt: new Date() })
        .where(and(eq(userProgress.userId, progress.userId), eq(userProgress.topic, progress.topic)))
        .returning();
      return updatedProgress;
    } else {
      const [newProgress] = await db.insert(userProgress).values(progress).returning();
      return newProgress;
    }
  }

  async getUserStats(userId: string): Promise<any> {
    const user = await this.getUser(userId);
    const questionAttempts = await this.getUserQuestionAttempts(userId);
    const challengeAttempts = await this.getUserChallengeAttempts(userId);
    const achievements = await this.getUserAchievements(userId);
    const progress = await this.getUserProgress(userId);
    
    const questionsCompleted = questionAttempts.filter(a => a.isCorrect).length;
    const challengesCompleted = challengeAttempts.filter(a => a.isCompleted).length;
    const accuracyRate = questionAttempts.length > 0 
      ? Math.round((questionsCompleted / questionAttempts.length) * 100) 
      : 0;
    
    return {
      user,
      totalXP: user?.totalXP || 0,
      studyStreak: user?.studyStreak || 0,
      questionsCompleted,
      challengesCompleted,
      accuracyRate,
      totalAttempts: questionAttempts.length + challengeAttempts.length,
      achievements: achievements.length,
      progressByTopic: progress,
    };
  }

  async getLeaderboard(limit: number = 10): Promise<any[]> {
    return await db
      .select({
        id: users.id,
        firstName: users.firstName,
        lastName: users.lastName,
        totalXP: users.totalXP,
        studyStreak: users.studyStreak,
      })
      .from(users)
      .orderBy(desc(users.totalXP))
      .limit(limit);
  }

  // Admin operations
  async getAdminStats(): Promise<any> {
    const [userCount] = await db.select({ count: count() }).from(users);
    const [questionCount] = await db.select({ count: count() }).from(questions);
    const [challengeCount] = await db.select({ count: count() }).from(codingChallenges);
    const [attemptCount] = await db.select({ count: count() }).from(userQuestionAttempts);
    
    return {
      totalUsers: userCount.count,
      totalQuestions: questionCount.count,
      totalChallenges: challengeCount.count,
      totalAttempts: attemptCount.count,
    };
  }

  async searchQuestions(query: string): Promise<Question[]> {
    return await db
      .select()
      .from(questions)
      .where(sql`${questions.title} ILIKE ${`%${query}%`} OR ${questions.content} ILIKE ${`%${query}%`}`)
      .limit(20);
  }
}

export const storage = new DatabaseStorage();
