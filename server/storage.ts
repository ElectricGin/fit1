import { 
  users, profiles, bodyScans, exercises, skillTreeNodes, userSkillProgress,
  workoutSchedules, nutritionLogs, conversations, messages, weightLogs,
  type User, type InsertUser, type Profile, type InsertProfile,
  type BodyScan, type InsertBodyScan, type Exercise, type InsertExercise,
  type SkillTreeNode, type UserSkillProgress, type WorkoutSchedule, type InsertWorkoutSchedule,
  type NutritionLog, type InsertNutritionLog, type Conversation, type InsertConversation,
  type Message, type InsertMessage, type WeightLog, type InsertWeightLog
} from "@shared/schema";
import { db } from "./db";
import { eq, and, gte, lte, desc, sql } from "drizzle-orm";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Profiles
  getProfile(userId: string): Promise<Profile | undefined>;
  createProfile(profile: InsertProfile): Promise<Profile>;
  updateProfile(userId: string, profile: Partial<InsertProfile>): Promise<Profile | undefined>;

  // Body Scans
  getBodyScans(userId: string): Promise<BodyScan[]>;
  getBodyScan(id: number): Promise<BodyScan | undefined>;
  createBodyScan(scan: InsertBodyScan): Promise<BodyScan>;
  updateBodyScan(id: number, scan: Partial<InsertBodyScan>): Promise<BodyScan | undefined>;
  deleteAllBodyScans(userId: string): Promise<void>;
  countBodyScans(userId: string): Promise<number>;

  // Exercises
  getExercises(): Promise<Exercise[]>;
  getExercise(id: number): Promise<Exercise | undefined>;
  createExercise(exercise: InsertExercise): Promise<Exercise>;

  // Skill Tree
  getSkillTreeNodes(): Promise<SkillTreeNode[]>;
  getSkillNodeByExerciseId(exerciseId: number): Promise<SkillTreeNode | undefined>;
  getUserSkillProgress(userId: string): Promise<UserSkillProgress[]>;
  updateSkillProgress(userId: string, nodeId: number, xpEarned: number): Promise<UserSkillProgress>;
  unlockChildSkills(userId: string, parentNodeId: number): Promise<void>;

  // Workout Schedules
  getWorkoutSchedules(userId: string, startDate: Date, endDate: Date): Promise<WorkoutSchedule[]>;
  getTodayWorkout(userId: string): Promise<WorkoutSchedule | undefined>;
  createWorkoutSchedule(schedule: InsertWorkoutSchedule): Promise<WorkoutSchedule>;
  completeWorkout(id: number): Promise<WorkoutSchedule | undefined>;
  completeWorkoutWithXP(id: number, userId: string): Promise<WorkoutSchedule | undefined>;

  // Nutrition
  getNutritionLogs(userId: string, date?: Date): Promise<NutritionLog[]>;
  getTodayNutrition(userId: string): Promise<NutritionLog[]>;
  createNutritionLog(log: InsertNutritionLog): Promise<NutritionLog>;

  // Conversations
  getConversations(userId: string): Promise<Conversation[]>;
  getConversation(id: number): Promise<Conversation | undefined>;
  getConversationMessages(conversationId: number): Promise<Message[]>;
  createConversation(conversation: InsertConversation): Promise<Conversation>;
  deleteConversation(id: number): Promise<void>;
  createMessage(message: InsertMessage): Promise<Message>;

  // Weight Logs
  getWeightLogs(userId: string): Promise<WeightLog[]>;
  createWeightLog(log: InsertWeightLog): Promise<WeightLog>;

  // Stats
  getWeeklyStats(userId: string): Promise<{
    workoutsCompleted: number;
    streakDays: number;
    totalCaloriesBurned: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  // Users
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  // Profiles
  async getProfile(userId: string): Promise<Profile | undefined> {
    const [profile] = await db.select().from(profiles).where(eq(profiles.userId, userId));
    return profile || undefined;
  }

  async createProfile(profile: InsertProfile): Promise<Profile> {
    const [created] = await db.insert(profiles).values(profile).returning();
    return created;
  }

  async updateProfile(userId: string, profileData: Partial<InsertProfile>): Promise<Profile | undefined> {
    const existing = await this.getProfile(userId);
    if (!existing) return undefined;
    
    const [updated] = await db
      .update(profiles)
      .set({ ...profileData, updatedAt: new Date() })
      .where(eq(profiles.userId, userId))
      .returning();
    return updated || undefined;
  }

  // Body Scans
  async getBodyScans(userId: string): Promise<BodyScan[]> {
    return db.select().from(bodyScans).where(eq(bodyScans.userId, userId)).orderBy(desc(bodyScans.createdAt));
  }

  async getBodyScan(id: number): Promise<BodyScan | undefined> {
    const [scan] = await db.select().from(bodyScans).where(eq(bodyScans.id, id));
    return scan || undefined;
  }

  async createBodyScan(scan: InsertBodyScan): Promise<BodyScan> {
    const [created] = await db.insert(bodyScans).values(scan).returning();
    return created;
  }

  async updateBodyScan(id: number, scan: Partial<InsertBodyScan>): Promise<BodyScan | undefined> {
    const [updated] = await db.update(bodyScans).set(scan).where(eq(bodyScans.id, id)).returning();
    return updated || undefined;
  }

  async deleteAllBodyScans(userId: string): Promise<void> {
    await db.delete(bodyScans).where(eq(bodyScans.userId, userId));
  }

  async countBodyScans(userId: string): Promise<number> {
    const result = await db.select({ count: sql<number>`count(*)` }).from(bodyScans).where(eq(bodyScans.userId, userId));
    return Number(result[0]?.count || 0);
  }

  // Exercises
  async getExercises(): Promise<Exercise[]> {
    return db.select().from(exercises);
  }

  async getExercise(id: number): Promise<Exercise | undefined> {
    const [exercise] = await db.select().from(exercises).where(eq(exercises.id, id));
    return exercise || undefined;
  }

  async createExercise(exercise: InsertExercise): Promise<Exercise> {
    const [created] = await db.insert(exercises).values(exercise).returning();
    return created;
  }

  // Skill Tree
  async getSkillTreeNodes(): Promise<SkillTreeNode[]> {
    return db.select().from(skillTreeNodes).orderBy(skillTreeNodes.level, skillTreeNodes.category);
  }

  async getSkillNodeByExerciseId(exerciseId: number): Promise<SkillTreeNode | undefined> {
    const [node] = await db.select().from(skillTreeNodes)
      .where(eq(skillTreeNodes.exerciseId, exerciseId))
      .limit(1);
    return node || undefined;
  }

  async getUserSkillProgress(userId: string): Promise<UserSkillProgress[]> {
    return db.select().from(userSkillProgress).where(eq(userSkillProgress.userId, userId));
  }

  async updateSkillProgress(userId: string, nodeId: number, xpEarned: number): Promise<UserSkillProgress> {
    const [node] = await db.select().from(skillTreeNodes).where(eq(skillTreeNodes.id, nodeId));
    const xpRequired = node?.xpRequired || 0;
    
    const existing = await db.select().from(userSkillProgress)
      .where(and(eq(userSkillProgress.userId, userId), eq(userSkillProgress.nodeId, nodeId)));
    
    if (existing.length > 0) {
      const newXp = existing[0].xpEarned! + xpEarned;
      const isCompleted = newXp >= xpRequired;
      
      const [updated] = await db.update(userSkillProgress)
        .set({ 
          xpEarned: newXp, 
          isUnlocked: true,
          completedAt: isCompleted && !existing[0].completedAt ? new Date() : existing[0].completedAt
        })
        .where(and(eq(userSkillProgress.userId, userId), eq(userSkillProgress.nodeId, nodeId)))
        .returning();
      
      if (isCompleted && !existing[0].completedAt) {
        await this.unlockChildSkills(userId, nodeId);
      }
      
      return updated;
    } else {
      const isCompleted = xpEarned >= xpRequired;
      const [created] = await db.insert(userSkillProgress)
        .values({ 
          userId, 
          nodeId, 
          xpEarned, 
          isUnlocked: true,
          completedAt: isCompleted ? new Date() : undefined
        })
        .returning();
      
      if (isCompleted) {
        await this.unlockChildSkills(userId, nodeId);
      }
      
      return created;
    }
  }

  async unlockChildSkills(userId: string, parentNodeId: number): Promise<void> {
    const childNodes = await db.select().from(skillTreeNodes)
      .where(eq(skillTreeNodes.parentNodeId, parentNodeId));
    
    for (const child of childNodes) {
      const existing = await db.select().from(userSkillProgress)
        .where(and(eq(userSkillProgress.userId, userId), eq(userSkillProgress.nodeId, child.id)));
      
      if (existing.length === 0) {
        await db.insert(userSkillProgress)
          .values({ userId, nodeId: child.id, xpEarned: 0, isUnlocked: true });
      } else if (!existing[0].isUnlocked) {
        await db.update(userSkillProgress)
          .set({ isUnlocked: true })
          .where(and(eq(userSkillProgress.userId, userId), eq(userSkillProgress.nodeId, child.id)));
      }
    }
  }

  // Workout Schedules
  async getWorkoutSchedules(userId: string, startDate: Date, endDate: Date): Promise<WorkoutSchedule[]> {
    return db.select().from(workoutSchedules)
      .where(and(
        eq(workoutSchedules.userId, userId),
        gte(workoutSchedules.date, startDate),
        lte(workoutSchedules.date, endDate)
      ))
      .orderBy(workoutSchedules.date);
  }

  async getTodayWorkout(userId: string): Promise<WorkoutSchedule | undefined> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const [workout] = await db.select().from(workoutSchedules)
      .where(and(
        eq(workoutSchedules.userId, userId),
        gte(workoutSchedules.date, today),
        lte(workoutSchedules.date, tomorrow)
      ))
      .limit(1);
    return workout || undefined;
  }

  async createWorkoutSchedule(schedule: InsertWorkoutSchedule): Promise<WorkoutSchedule> {
    const [created] = await db.insert(workoutSchedules).values(schedule).returning();
    return created;
  }

  async completeWorkout(id: number): Promise<WorkoutSchedule | undefined> {
    const [updated] = await db.update(workoutSchedules)
      .set({ isCompleted: true, completedAt: new Date() })
      .where(eq(workoutSchedules.id, id))
      .returning();
    return updated || undefined;
  }

  async completeWorkoutWithXP(id: number, userId: string): Promise<WorkoutSchedule | undefined> {
    const [workout] = await db.select().from(workoutSchedules)
      .where(eq(workoutSchedules.id, id));
    
    if (!workout || workout.isCompleted) {
      return workout || undefined;
    }

    const [updated] = await db.update(workoutSchedules)
      .set({ isCompleted: true, completedAt: new Date() })
      .where(eq(workoutSchedules.id, id))
      .returning();

    // If workout is linked to a skill node, award XP directly
    if (workout.skillNodeId) {
      const xpReward = workout.xpReward || 25;
      await this.updateSkillProgress(userId, workout.skillNodeId, xpReward);
    }

    // Also handle legacy exercise-based XP
    const exercisesData = workout.exercises as Array<{ exerciseId?: number; id?: number }> | null;
    if (exercisesData && Array.isArray(exercisesData)) {
      const XP_PER_EXERCISE = 25;
      
      for (const exercise of exercisesData) {
        const exerciseId = exercise.exerciseId || exercise.id;
        if (exerciseId) {
          const skillNode = await this.getSkillNodeByExerciseId(exerciseId);
          if (skillNode) {
            await this.updateSkillProgress(userId, skillNode.id, XP_PER_EXERCISE);
          }
        }
      }
    }

    return updated || undefined;
  }

  // Nutrition
  async getNutritionLogs(userId: string, date?: Date): Promise<NutritionLog[]> {
    if (date) {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);

      return db.select().from(nutritionLogs)
        .where(and(
          eq(nutritionLogs.userId, userId),
          gte(nutritionLogs.loggedAt, startOfDay),
          lte(nutritionLogs.loggedAt, endOfDay)
        ))
        .orderBy(desc(nutritionLogs.loggedAt));
    }
    return db.select().from(nutritionLogs)
      .where(eq(nutritionLogs.userId, userId))
      .orderBy(desc(nutritionLogs.loggedAt));
  }

  async getTodayNutrition(userId: string): Promise<NutritionLog[]> {
    return this.getNutritionLogs(userId, new Date());
  }

  async createNutritionLog(log: InsertNutritionLog): Promise<NutritionLog> {
    const [created] = await db.insert(nutritionLogs).values(log).returning();
    return created;
  }

  // Conversations
  async getConversations(userId: string): Promise<Conversation[]> {
    return db.select().from(conversations)
      .where(eq(conversations.userId, userId))
      .orderBy(desc(conversations.createdAt));
  }

  async getConversation(id: number): Promise<Conversation | undefined> {
    const [conversation] = await db.select().from(conversations).where(eq(conversations.id, id));
    return conversation || undefined;
  }

  async getConversationMessages(conversationId: number): Promise<Message[]> {
    return db.select().from(messages)
      .where(eq(messages.conversationId, conversationId))
      .orderBy(messages.createdAt);
  }

  async createConversation(conversation: InsertConversation): Promise<Conversation> {
    const [created] = await db.insert(conversations).values(conversation).returning();
    return created;
  }

  async deleteConversation(id: number): Promise<void> {
    await db.delete(conversations).where(eq(conversations.id, id));
  }

  async createMessage(message: InsertMessage): Promise<Message> {
    const [created] = await db.insert(messages).values(message).returning();
    return created;
  }

  // Weight Logs
  async getWeightLogs(userId: string): Promise<WeightLog[]> {
    return db.select().from(weightLogs)
      .where(eq(weightLogs.userId, userId))
      .orderBy(desc(weightLogs.loggedAt));
  }

  async createWeightLog(log: InsertWeightLog): Promise<WeightLog> {
    const [created] = await db.insert(weightLogs).values(log).returning();
    return created;
  }

  // Stats
  async getWeeklyStats(userId: string): Promise<{
    workoutsCompleted: number;
    streakDays: number;
    totalCaloriesBurned: number;
  }> {
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

    const completedWorkouts = await db.select().from(workoutSchedules)
      .where(and(
        eq(workoutSchedules.userId, userId),
        eq(workoutSchedules.isCompleted, true),
        gte(workoutSchedules.completedAt, oneWeekAgo)
      ));

    return {
      workoutsCompleted: completedWorkouts.length,
      streakDays: Math.min(completedWorkouts.length, 7),
      totalCaloriesBurned: completedWorkouts.length * 300, // Estimate
    };
  }
}

export const storage = new DatabaseStorage();
