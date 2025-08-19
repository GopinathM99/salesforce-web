import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { 
  insertQuestionSchema, 
  insertCodingChallengeSchema,
  insertUserQuestionAttemptSchema,
  insertUserChallengeAttemptSchema,
  insertUserBookmarkSchema,
  insertUserAchievementSchema,
  insertUserProgressSchema
} from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Question routes
  app.get("/api/questions", async (req, res) => {
    try {
      const { topic, difficulty, limit, offset } = req.query;
      const filters = {
        topic: topic as string,
        difficulty: difficulty as string,
        limit: limit ? parseInt(limit as string) : undefined,
        offset: offset ? parseInt(offset as string) : undefined,
      };
      const questions = await storage.getAllQuestions(filters);
      res.json(questions);
    } catch (error) {
      console.error("Error fetching questions:", error);
      res.status(500).json({ message: "Failed to fetch questions" });
    }
  });

  app.get("/api/questions/search", async (req, res) => {
    try {
      const { q } = req.query;
      if (!q) {
        return res.status(400).json({ message: "Search query required" });
      }
      const questions = await storage.searchQuestions(q as string);
      res.json(questions);
    } catch (error) {
      console.error("Error searching questions:", error);
      res.status(500).json({ message: "Failed to search questions" });
    }
  });

  app.get("/api/questions/:id", async (req, res) => {
    try {
      const question = await storage.getQuestion(req.params.id);
      if (!question) {
        return res.status(404).json({ message: "Question not found" });
      }
      res.json(question);
    } catch (error) {
      console.error("Error fetching question:", error);
      res.status(500).json({ message: "Failed to fetch question" });
    }
  });

  app.post("/api/questions", isAuthenticated, async (req: any, res) => {
    try {
      const questionData = insertQuestionSchema.parse({
        ...req.body,
        createdBy: req.user.claims.sub,
      });
      const question = await storage.createQuestion(questionData);
      res.status(201).json(question);
    } catch (error) {
      console.error("Error creating question:", error);
      res.status(500).json({ message: "Failed to create question" });
    }
  });

  app.put("/api/questions/:id", isAuthenticated, async (req: any, res) => {
    try {
      const questionData = insertQuestionSchema.partial().parse(req.body);
      const question = await storage.updateQuestion(req.params.id, questionData);
      res.json(question);
    } catch (error) {
      console.error("Error updating question:", error);
      res.status(500).json({ message: "Failed to update question" });
    }
  });

  app.delete("/api/questions/:id", isAuthenticated, async (req, res) => {
    try {
      const success = await storage.deleteQuestion(req.params.id);
      if (!success) {
        return res.status(404).json({ message: "Question not found" });
      }
      res.json({ message: "Question deleted successfully" });
    } catch (error) {
      console.error("Error deleting question:", error);
      res.status(500).json({ message: "Failed to delete question" });
    }
  });

  // Coding challenge routes
  app.get("/api/challenges", async (req, res) => {
    try {
      const { topic, difficulty, limit, offset } = req.query;
      const filters = {
        topic: topic as string,
        difficulty: difficulty as string,
        limit: limit ? parseInt(limit as string) : undefined,
        offset: offset ? parseInt(offset as string) : undefined,
      };
      const challenges = await storage.getAllCodingChallenges(filters);
      res.json(challenges);
    } catch (error) {
      console.error("Error fetching challenges:", error);
      res.status(500).json({ message: "Failed to fetch challenges" });
    }
  });

  app.get("/api/challenges/:id", async (req, res) => {
    try {
      const challenge = await storage.getCodingChallenge(req.params.id);
      if (!challenge) {
        return res.status(404).json({ message: "Challenge not found" });
      }
      res.json(challenge);
    } catch (error) {
      console.error("Error fetching challenge:", error);
      res.status(500).json({ message: "Failed to fetch challenge" });
    }
  });

  app.post("/api/challenges", isAuthenticated, async (req: any, res) => {
    try {
      const challengeData = insertCodingChallengeSchema.parse({
        ...req.body,
        createdBy: req.user.claims.sub,
      });
      const challenge = await storage.createCodingChallenge(challengeData);
      res.status(201).json(challenge);
    } catch (error) {
      console.error("Error creating challenge:", error);
      res.status(500).json({ message: "Failed to create challenge" });
    }
  });

  // User attempt routes
  app.post("/api/attempts/questions", isAuthenticated, async (req: any, res) => {
    try {
      const attemptData = insertUserQuestionAttemptSchema.parse({
        ...req.body,
        userId: req.user.claims.sub,
      });
      const attempt = await storage.recordQuestionAttempt(attemptData);
      
      // Award XP for correct answers
      if (attempt.isCorrect) {
        const question = await storage.getQuestion(attempt.questionId);
        if (question) {
          await storage.upsertUser({
            id: req.user.claims.sub,
            totalXP: (await storage.getUser(req.user.claims.sub))?.totalXP || 0 + (question.xpReward || 10),
          });
        }
      }
      
      res.status(201).json(attempt);
    } catch (error) {
      console.error("Error recording question attempt:", error);
      res.status(500).json({ message: "Failed to record attempt" });
    }
  });

  app.post("/api/attempts/challenges", isAuthenticated, async (req: any, res) => {
    try {
      const attemptData = insertUserChallengeAttemptSchema.parse({
        ...req.body,
        userId: req.user.claims.sub,
      });
      const attempt = await storage.recordChallengeAttempt(attemptData);
      res.status(201).json(attempt);
    } catch (error) {
      console.error("Error recording challenge attempt:", error);
      res.status(500).json({ message: "Failed to record attempt" });
    }
  });

  app.get("/api/attempts/questions", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { questionId } = req.query;
      const attempts = await storage.getUserQuestionAttempts(userId, questionId as string);
      res.json(attempts);
    } catch (error) {
      console.error("Error fetching question attempts:", error);
      res.status(500).json({ message: "Failed to fetch attempts" });
    }
  });

  app.get("/api/attempts/challenges", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { challengeId } = req.query;
      const attempts = await storage.getUserChallengeAttempts(userId, challengeId as string);
      res.json(attempts);
    } catch (error) {
      console.error("Error fetching challenge attempts:", error);
      res.status(500).json({ message: "Failed to fetch attempts" });
    }
  });

  // Bookmark routes
  app.get("/api/bookmarks", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const bookmarks = await storage.getUserBookmarks(userId);
      res.json(bookmarks);
    } catch (error) {
      console.error("Error fetching bookmarks:", error);
      res.status(500).json({ message: "Failed to fetch bookmarks" });
    }
  });

  app.post("/api/bookmarks", isAuthenticated, async (req: any, res) => {
    try {
      const bookmarkData = insertUserBookmarkSchema.parse({
        ...req.body,
        userId: req.user.claims.sub,
      });
      const bookmark = await storage.addBookmark(bookmarkData);
      res.status(201).json(bookmark);
    } catch (error) {
      console.error("Error adding bookmark:", error);
      res.status(500).json({ message: "Failed to add bookmark" });
    }
  });

  app.delete("/api/bookmarks", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { questionId, challengeId } = req.query;
      const success = await storage.removeBookmark(userId, questionId as string, challengeId as string);
      if (!success) {
        return res.status(404).json({ message: "Bookmark not found" });
      }
      res.json({ message: "Bookmark removed successfully" });
    } catch (error) {
      console.error("Error removing bookmark:", error);
      res.status(500).json({ message: "Failed to remove bookmark" });
    }
  });

  // Achievement routes
  app.get("/api/achievements", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const achievements = await storage.getUserAchievements(userId);
      res.json(achievements);
    } catch (error) {
      console.error("Error fetching achievements:", error);
      res.status(500).json({ message: "Failed to fetch achievements" });
    }
  });

  // Progress routes
  app.get("/api/progress", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const progress = await storage.getUserProgress(userId);
      res.json(progress);
    } catch (error) {
      console.error("Error fetching progress:", error);
      res.status(500).json({ message: "Failed to fetch progress" });
    }
  });

  app.get("/api/stats", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const stats = await storage.getUserStats(userId);
      res.json(stats);
    } catch (error) {
      console.error("Error fetching stats:", error);
      res.status(500).json({ message: "Failed to fetch stats" });
    }
  });

  app.get("/api/leaderboard", async (req, res) => {
    try {
      const { limit } = req.query;
      const leaderboard = await storage.getLeaderboard(limit ? parseInt(limit as string) : 10);
      res.json(leaderboard);
    } catch (error) {
      console.error("Error fetching leaderboard:", error);
      res.status(500).json({ message: "Failed to fetch leaderboard" });
    }
  });

  // Admin routes
  app.get("/api/admin/stats", isAuthenticated, async (req: any, res) => {
    try {
      // Check if user is admin
      const user = await storage.getUser(req.user.claims.sub);
      if (user?.role !== "admin") {
        return res.status(403).json({ message: "Admin access required" });
      }
      
      const stats = await storage.getAdminStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching admin stats:", error);
      res.status(500).json({ message: "Failed to fetch admin stats" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
