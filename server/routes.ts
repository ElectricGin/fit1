import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import session from "express-session";
import bcrypt from "bcrypt";
import { storage } from "./storage";
import { 
  insertUserSchema, insertProfileSchema, insertNutritionLogSchema,
  insertWeightLogSchema, insertWorkoutScheduleSchema
} from "@shared/schema";
import OpenAI from "openai";
import multer from "multer";
import { z } from "zod";

// OpenAI client using Replit AI Integrations
const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

// Session type extension
declare module "express-session" {
  interface SessionData {
    userId?: string;
  }
}

// Multer for file uploads with size limit (5MB max per file)
const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }
});

// Auth middleware
function requireAuth(req: Request, res: Response, next: Function) {
  if (!req.session.userId) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  next();
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Session middleware
  const sessionSecret = process.env.SESSION_SECRET;
  if (!sessionSecret && process.env.NODE_ENV === "production") {
    throw new Error("SESSION_SECRET environment variable is required in production");
  }
  
  app.use(
    session({
      secret: sessionSecret || "fit1-dev-secret-key",
      resave: false,
      saveUninitialized: false,
      cookie: {
        secure: process.env.NODE_ENV === "production",
        httpOnly: true,
        maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
      },
    })
  );

  // ==================== AUTH ROUTES ====================
  
  app.post("/api/auth/register", async (req, res) => {
    try {
      const parsed = insertUserSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: "Invalid input", errors: parsed.error.errors });
      }

      const existing = await storage.getUserByUsername(parsed.data.username);
      if (existing) {
        return res.status(400).json({ message: "Username already taken" });
      }

      const hashedPassword = await bcrypt.hash(parsed.data.password, 10);
      const user = await storage.createUser({
        username: parsed.data.username,
        password: hashedPassword,
      });

      req.session.userId = user.id;
      res.json({ user: { id: user.id, username: user.username } });
    } catch (error) {
      console.error("Registration error:", error);
      res.status(500).json({ message: "Failed to register" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { username, password } = req.body;
      
      const user = await storage.getUserByUsername(username);
      if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const valid = await bcrypt.compare(password, user.password);
      if (!valid) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      req.session.userId = user.id;
      
      const profile = await storage.getProfile(user.id);
      res.json({ 
        user: { id: user.id, username: user.username },
        profile 
      });
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ message: "Failed to login" });
    }
  });

  app.post("/api/auth/logout", (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ message: "Failed to logout" });
      }
      res.json({ message: "Logged out" });
    });
  });

  app.get("/api/auth/me", async (req, res) => {
    if (!req.session.userId) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    try {
      const user = await storage.getUser(req.session.userId);
      if (!user) {
        return res.status(401).json({ message: "User not found" });
      }

      const profile = await storage.getProfile(user.id);
      res.json({ 
        user: { id: user.id, username: user.username },
        profile 
      });
    } catch (error) {
      console.error("Auth check error:", error);
      res.status(500).json({ message: "Failed to check auth" });
    }
  });

  // ==================== PROFILE ROUTES ====================

  app.get("/api/profile", requireAuth, async (req, res) => {
    try {
      const profile = await storage.getProfile(req.session.userId!);
      if (!profile) {
        return res.status(404).json({ message: "Profile not found" });
      }
      res.json(profile);
    } catch (error) {
      console.error("Get profile error:", error);
      res.status(500).json({ message: "Failed to get profile" });
    }
  });

  app.post("/api/profile", requireAuth, async (req, res) => {
    try {
      const parsed = insertProfileSchema.safeParse({
        ...req.body,
        userId: req.session.userId,
      });
      
      if (!parsed.success) {
        return res.status(400).json({ message: "Invalid input", errors: parsed.error.errors });
      }

      // Calculate calorie and macro targets based on profile
      const { age, biologicalSex, heightFt = 0, heightIn = 0, weightLb = 0, activityLevel, primaryGoal } = parsed.data;

      // Convert to metric for calculation
      const heightCm = (heightFt * 30.48) + (heightIn * 2.54);
      const weightKg = weightLb * 0.453592;
      
      // Mifflin-St Jeor Equation for BMR
      let bmr = 10 * weightKg + 6.25 * heightCm - 5 * age;
      bmr += biologicalSex === "male" ? 5 : -161;

      // Activity multipliers
      const activityMultipliers: Record<string, number> = {
        sedentary: 1.2,
        light: 1.375,
        moderate: 1.55,
        active: 1.725,
        very_active: 1.9,
      };

      let tdee = bmr * (activityMultipliers[activityLevel] || 1.55);

      // Adjust for goal
      if (primaryGoal === "lose_weight") {
        tdee -= 500;
      } else if (primaryGoal === "build_muscle") {
        tdee += 300;
      }

      const dailyCalorieTarget = Math.round(tdee);
      const proteinTarget = Math.round(weightKg * 2.2); // 1g per lb (approx 2.2g per kg) for active individuals
      const fatTarget = Math.round((dailyCalorieTarget * 0.25) / 9);
      const carbsTarget = Math.round((dailyCalorieTarget - proteinTarget * 4 - fatTarget * 9) / 4);

      const profile = await storage.createProfile({
        ...parsed.data,
        dailyCalorieTarget,
        proteinTarget,
        carbsTarget,
        fatTarget,
      });

      res.json(profile);
    } catch (error) {
      console.error("Create profile error:", error);
      res.status(500).json({ message: "Failed to create profile" });
    }
  });

  app.patch("/api/profile", requireAuth, async (req, res) => {
    try {
      const profile = await storage.updateProfile(req.session.userId!, req.body);
      if (!profile) {
        return res.status(404).json({ message: "Profile not found" });
      }
      res.json(profile);
    } catch (error) {
      console.error("Update profile error:", error);
      res.status(500).json({ message: "Failed to update profile" });
    }
  });

  // ==================== BODY SCAN ROUTES ====================

  app.get("/api/body-scans", requireAuth, async (req, res) => {
    try {
      const scans = await storage.getBodyScans(req.session.userId!);
      res.json(scans);
    } catch (error) {
      console.error("Get body scans error:", error);
      res.status(500).json({ message: "Failed to get body scans" });
    }
  });

  app.get("/api/body-scans/count", requireAuth, async (req, res) => {
    try {
      const count = await storage.countBodyScans(req.session.userId!);
      res.json(count);
    } catch (error) {
      console.error("Count body scans error:", error);
      res.status(500).json({ message: "Failed to count body scans" });
    }
  });

  app.post("/api/body-scans", requireAuth, upload.fields([
    { name: "frontPhoto", maxCount: 1 },
    { name: "sidePhoto", maxCount: 1 },
  ]), async (req, res) => {
    try {
      const files = req.files as { [fieldname: string]: Express.Multer.File[] };
      
      // Store photos as base64 for simplicity (in production, use object storage)
      let frontPhotoUrl: string | undefined;
      let sidePhotoUrl: string | undefined;

      if (files?.frontPhoto?.[0]) {
        frontPhotoUrl = `data:${files.frontPhoto[0].mimetype};base64,${files.frontPhoto[0].buffer.toString("base64")}`;
      }
      if (files?.sidePhoto?.[0]) {
        sidePhotoUrl = `data:${files.sidePhoto[0].mimetype};base64,${files.sidePhoto[0].buffer.toString("base64")}`;
      }

      // Create initial scan
      const scan = await storage.createBodyScan({
        userId: req.session.userId!,
        frontPhotoUrl,
        sidePhotoUrl,
        consentGiven: req.body.consentGiven === "true",
      });

      // Analyze with AI if photos present
      if (frontPhotoUrl || sidePhotoUrl) {
        try {
          const imageContent: OpenAI.Chat.ChatCompletionContentPart[] = [];
          
          if (frontPhotoUrl) {
            imageContent.push({
              type: "image_url",
              image_url: { url: frontPhotoUrl, detail: "low" },
            });
          }
          if (sidePhotoUrl) {
            imageContent.push({
              type: "image_url", 
              image_url: { url: sidePhotoUrl, detail: "low" },
            });
          }

          const response = await openai.chat.completions.create({
            model: "gpt-4o",
            messages: [
              {
                role: "system",
                content: `You are a professional fitness coach analyzing body photos. Provide helpful, encouraging feedback about posture and potential focus areas. Return JSON with:
                - postureScore: number 1-100
                - bodyFatEstimate: number (rough percentage estimate)
                - focusAreas: string[] (areas to work on like "core_strength", "posture", "flexibility", "upper_body", "lower_body")
                - insights: string[] (3 positive observations)
                - recommendations: string[] (3 actionable exercise recommendations)
                
                Be encouraging and supportive. Never make negative or discouraging comments about appearance.`,
              },
              {
                role: "user",
                content: [
                  { type: "text", text: "Please analyze these fitness photos and provide feedback:" },
                  ...imageContent,
                ],
              },
            ],
            response_format: { type: "json_object" },
          });

          const analysis = JSON.parse(response.choices[0].message.content || "{}");
          
          await storage.updateBodyScan(scan.id, {
            analysisResult: analysis,
            postureScore: analysis.postureScore,
            bodyFatEstimate: analysis.bodyFatEstimate,
            focusAreas: analysis.focusAreas,
          });

          const updatedScan = await storage.getBodyScan(scan.id);
          res.json(updatedScan);
        } catch (aiError) {
          console.error("AI analysis error:", aiError);
          // Return scan without analysis if AI fails
          res.json(scan);
        }
      } else {
        res.json(scan);
      }
    } catch (error) {
      console.error("Create body scan error:", error);
      res.status(500).json({ message: "Failed to create body scan" });
    }
  });

  app.delete("/api/body-scans/all", requireAuth, async (req, res) => {
    try {
      await storage.deleteAllBodyScans(req.session.userId!);
      res.json({ message: "All photos deleted" });
    } catch (error) {
      console.error("Delete body scans error:", error);
      res.status(500).json({ message: "Failed to delete body scans" });
    }
  });

  // ==================== SKILL TREE ROUTES ====================

  app.get("/api/skill-tree", requireAuth, async (req, res) => {
    try {
      const nodes = await storage.getSkillTreeNodes();
      const progress = await storage.getUserSkillProgress(req.session.userId!);
      const allExercises = await storage.getExercises();
      
      const nodesWithProgress = nodes.map(node => ({
        ...node,
        progress: progress.find(p => p.nodeId === node.id),
        exercise: node.exerciseId ? allExercises.find(e => e.id === node.exerciseId) : undefined,
      }));

      res.json(nodesWithProgress);
    } catch (error) {
      console.error("Get skill tree error:", error);
      res.status(500).json({ message: "Failed to get skill tree" });
    }
  });

  app.post("/api/skill-tree/:nodeId/progress", requireAuth, async (req, res) => {
    try {
      const nodeId = parseInt(req.params.nodeId as string);
      const xpEarnedSchema = z.object({ xpEarned: z.number().min(0) });
      const parsed = xpEarnedSchema.safeParse(req.body);
      
      if (!parsed.success) {
        return res.status(400).json({ message: "Invalid input", errors: parsed.error.errors });
      }
      
      const progress = await storage.updateSkillProgress(
        req.session.userId!, 
        nodeId, 
        parsed.data.xpEarned
      );
      res.json(progress);
    } catch (error) {
      console.error("Update skill progress error:", error);
      res.status(500).json({ message: "Failed to update skill progress" });
    }
  });

  app.post("/api/skill-tree/:nodeId/schedule", requireAuth, async (req, res) => {
    try {
      const nodeId = parseInt(req.params.nodeId as string);
      const scheduleSchema = z.object({
        date: z.string().transform(s => new Date(s)),
        xpReward: z.number().min(1).default(25),
      });
      
      const parsed = scheduleSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: "Invalid input", errors: parsed.error.errors });
      }

      const nodes = await storage.getSkillTreeNodes();
      const node = nodes.find(n => n.id === nodeId);
      
      if (!node) {
        return res.status(404).json({ message: "Skill node not found" });
      }

      const schedule = await storage.createWorkoutSchedule({
        userId: req.session.userId!,
        date: parsed.data.date,
        workoutType: node.category,
        title: node.name,
        description: node.description || `Practice ${node.name} to earn ${parsed.data.xpReward} XP`,
        duration: 15,
        skillNodeId: nodeId,
        xpReward: parsed.data.xpReward,
      });

      res.json(schedule);
    } catch (error) {
      console.error("Schedule skill workout error:", error);
      res.status(500).json({ message: "Failed to schedule workout" });
    }
  });

  // ==================== WORKOUT ROUTES ====================

  app.get("/api/workouts/today", requireAuth, async (req, res) => {
    try {
      const workout = await storage.getTodayWorkout(req.session.userId!);
      res.json(workout || null);
    } catch (error) {
      console.error("Get today workout error:", error);
      res.status(500).json({ message: "Failed to get today's workout" });
    }
  });

  app.get("/api/workouts/schedule/:startDate/:endDate", requireAuth, async (req, res) => {
    try {
      const start = new Date(req.params.startDate as string);
      const end = new Date(req.params.endDate as string);

      const schedules = await storage.getWorkoutSchedules(req.session.userId!, start, end);
      res.json(schedules);
    } catch (error) {
      console.error("Get workout schedule error:", error);
      res.status(500).json({ message: "Failed to get workout schedule" });
    }
  });

  app.get("/api/workouts/schedule", requireAuth, async (req, res) => {
    try {
      const { startDate, endDate } = req.query;
      const start = startDate ? new Date(startDate as string) : new Date();
      const end = endDate ? new Date(endDate as string) : new Date(Date.now() + 60 * 24 * 60 * 60 * 1000);

      const schedules = await storage.getWorkoutSchedules(req.session.userId!, start, end);
      res.json(schedules);
    } catch (error) {
      console.error("Get workout schedule error:", error);
      res.status(500).json({ message: "Failed to get workout schedule" });
    }
  });

  app.post("/api/workouts/schedule", requireAuth, async (req, res) => {
    try {
      const clientSchema = insertWorkoutScheduleSchema.omit({ userId: true }).extend({
        date: z.string().transform(s => new Date(s)),
      });
      
      const parsed = clientSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: "Invalid input", errors: parsed.error.errors });
      }
      
      const schedule = await storage.createWorkoutSchedule({
        ...parsed.data,
        userId: req.session.userId!,
      });
      res.json(schedule);
    } catch (error) {
      console.error("Create workout schedule error:", error);
      res.status(500).json({ message: "Failed to create workout schedule" });
    }
  });

  app.patch("/api/workouts/:id/complete", requireAuth, async (req, res) => {
    try {
      const workout = await storage.completeWorkoutWithXP(
        parseInt(req.params.id as string),
        req.session.userId!
      );
      if (!workout) {
        return res.status(404).json({ message: "Workout not found" });
      }
      res.json(workout);
    } catch (error) {
      console.error("Complete workout error:", error);
      res.status(500).json({ message: "Failed to complete workout" });
    }
  });

  // ==================== NUTRITION ROUTES ====================

  app.get("/api/nutrition/today", requireAuth, async (req, res) => {
    try {
      const logs = await storage.getTodayNutrition(req.session.userId!);
      res.json(logs);
    } catch (error) {
      console.error("Get today nutrition error:", error);
      res.status(500).json({ message: "Failed to get today's nutrition" });
    }
  });

  app.post("/api/nutrition", requireAuth, async (req, res) => {
    try {
      const parsed = insertNutritionLogSchema.safeParse({
        userId: req.session.userId!,
        mealDescription: req.body.mealDescription,
        calories: req.body.calories,
        protein: req.body.protein,
        carbs: req.body.carbs,
        fat: req.body.fat,
        mealType: req.body.mealType,
      });
      
      if (!parsed.success) {
        return res.status(400).json({ message: "Invalid input", errors: parsed.error.errors });
      }
      
      const log = await storage.createNutritionLog(parsed.data);
      res.json(log);
    } catch (error) {
      console.error("Create nutrition log error:", error);
      res.status(500).json({ message: "Failed to create nutrition log" });
    }
  });

  app.post("/api/nutrition/analyze", requireAuth, async (req, res) => {
    try {
      const { message } = req.body;

      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: `You are a nutrition assistant. When a user describes a meal, analyze it and estimate the nutritional content. 
            
            Return JSON with:
            - message: string (a friendly response about the meal)
            - nutritionData: { mealDescription: string, calories: number, protein: number, carbs: number, fat: number, mealType: "breakfast" | "lunch" | "dinner" | "snack" }
            
            If the message isn't about food, return just a message without nutritionData.
            Be encouraging and provide helpful tips when appropriate.`,
          },
          {
            role: "user",
            content: message,
          },
        ],
        response_format: { type: "json_object" },
      });

      const result = JSON.parse(response.choices[0].message.content || "{}");
      res.json(result);
    } catch (error) {
      console.error("Nutrition analyze error:", error);
      res.status(500).json({ message: "Failed to analyze meal" });
    }
  });

  // ==================== CHAT/CONVERSATION ROUTES ====================

  app.get("/api/conversations", requireAuth, async (req, res) => {
    try {
      const conversations = await storage.getConversations(req.session.userId!);
      res.json(conversations);
    } catch (error) {
      console.error("Get conversations error:", error);
      res.status(500).json({ message: "Failed to get conversations" });
    }
  });

  app.get("/api/conversations/:id", requireAuth, async (req, res) => {
    try {
      const conversation = await storage.getConversation(parseInt(req.params.id as string));
      if (!conversation) {
        return res.status(404).json({ message: "Conversation not found" });
      }

      const messages = await storage.getConversationMessages(conversation.id);
      res.json({ ...conversation, messages });
    } catch (error) {
      console.error("Get conversation error:", error);
      res.status(500).json({ message: "Failed to get conversation" });
    }
  });

  app.post("/api/conversations", requireAuth, async (req, res) => {
    try {
      const conversation = await storage.createConversation({
        userId: req.session.userId!,
        title: req.body.title || "New Chat",
      });
      res.json(conversation);
    } catch (error) {
      console.error("Create conversation error:", error);
      res.status(500).json({ message: "Failed to create conversation" });
    }
  });

  app.delete("/api/conversations/:id", requireAuth, async (req, res) => {
    try {
      await storage.deleteConversation(parseInt(req.params.id as string));
      res.json({ message: "Conversation deleted" });
    } catch (error) {
      console.error("Delete conversation error:", error);
      res.status(500).json({ message: "Failed to delete conversation" });
    }
  });

  app.post("/api/conversations/:id/messages", requireAuth, async (req, res) => {
    try {
      const conversationId = parseInt(req.params.id as string);
      const { content } = req.body;

      // Get user profile for personalized responses
      const profile = await storage.getProfile(req.session.userId!);

      // Save user message
      await storage.createMessage({
        conversationId,
        role: "user",
        content,
      });

      // Get conversation history
      const history = await storage.getConversationMessages(conversationId);
      const chatHistory = history.map(m => ({
        role: m.role as "user" | "assistant",
        content: m.content,
      }));

      // Stream response
      res.setHeader("Content-Type", "text/event-stream");
      res.setHeader("Cache-Control", "no-cache");
      res.setHeader("Connection", "keep-alive");

      const systemPrompt = `You are an AI fitness coach named fit1. You help users with:
- Workout planning and exercise guidance
- Nutrition advice and meal suggestions
- Motivation and accountability
- Progress tracking tips
- General fitness questions

User Profile:
- Age: ${profile?.age || "Unknown"}
- Goal: ${profile?.primaryGoal?.replace("_", " ") || "General fitness"}
- Activity Level: ${profile?.activityLevel || "Unknown"}
${profile?.age && profile.age >= 65 ? "\nIMPORTANT: This user is 65+. Recommend low-impact exercises and always remind them to consult their physician." : ""}

Be encouraging, supportive, and practical. Keep responses concise but helpful.`;

      const stream = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          { role: "system", content: systemPrompt },
          ...chatHistory,
          { role: "user", content },
        ],
        stream: true,
      });

      let fullResponse = "";

      for await (const chunk of stream) {
        const content = chunk.choices[0]?.delta?.content || "";
        if (content) {
          fullResponse += content;
          res.write(`data: ${JSON.stringify({ content })}\n\n`);
        }
      }

      // Save assistant message
      await storage.createMessage({
        conversationId,
        role: "assistant",
        content: fullResponse,
      });

      // Update conversation title if it's the first exchange
      if (history.length === 0) {
        // Could update conversation title based on first message
      }

      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
      res.end();
    } catch (error) {
      console.error("Chat error:", error);
      res.status(500).json({ message: "Failed to send message" });
    }
  });

  // ==================== WEIGHT LOG ROUTES ====================

  app.get("/api/weight-logs", requireAuth, async (req, res) => {
    try {
      const logs = await storage.getWeightLogs(req.session.userId!);
      res.json(logs);
    } catch (error) {
      console.error("Get weight logs error:", error);
      res.status(500).json({ message: "Failed to get weight logs" });
    }
  });

  app.post("/api/weight-logs", requireAuth, async (req, res) => {
    try {
      const parsed = insertWeightLogSchema.safeParse({
        userId: req.session.userId!,
        weightKg: req.body.weightKg,
      });
      
      if (!parsed.success) {
        return res.status(400).json({ message: "Invalid input", errors: parsed.error.errors });
      }
      
      const log = await storage.createWeightLog(parsed.data);
      res.json(log);
    } catch (error) {
      console.error("Create weight log error:", error);
      res.status(500).json({ message: "Failed to create weight log" });
    }
  });

  // ==================== STATS ROUTES ====================

  app.get("/api/stats/weekly", requireAuth, async (req, res) => {
    try {
      const stats = await storage.getWeeklyStats(req.session.userId!);
      res.json(stats);
    } catch (error) {
      console.error("Get weekly stats error:", error);
      res.status(500).json({ message: "Failed to get weekly stats" });
    }
  });

  return httpServer;
}
