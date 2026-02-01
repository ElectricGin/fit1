import { sql, relations } from "drizzle-orm";
import { pgTable, text, varchar, integer, real, boolean, timestamp, serial, json } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Users table - authentication
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  createdAt: timestamp("created_at").default(sql`CURRENT_TIMESTAMP`).notNull(),
});

// User profiles - mandatory onboarding data
export const profiles = pgTable("profiles", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }).unique(),
  age: integer("age").notNull(),
  biologicalSex: text("biological_sex").notNull(), // 'male' | 'female'
  heightCm: real("height_cm").notNull(),
  weightKg: real("weight_kg").notNull(),
  activityLevel: text("activity_level").notNull(), // 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active'
  primaryGoal: text("primary_goal").notNull(), // 'lose_weight' | 'build_muscle' | 'improve_fitness' | 'maintain' | 'flexibility'
  checkInFrequency: text("check_in_frequency").default("weekly"), // 'daily' | 'weekly' | 'custom'
  dailyCalorieTarget: integer("daily_calorie_target"),
  proteinTarget: integer("protein_target"),
  carbsTarget: integer("carbs_target"),
  fatTarget: integer("fat_target"),
  createdAt: timestamp("created_at").default(sql`CURRENT_TIMESTAMP`).notNull(),
  updatedAt: timestamp("updated_at").default(sql`CURRENT_TIMESTAMP`).notNull(),
});

// Body scans - photo analysis
export const bodyScans = pgTable("body_scans", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  frontPhotoUrl: text("front_photo_url"),
  sidePhotoUrl: text("side_photo_url"),
  analysisResult: json("analysis_result"), // AI analysis results
  postureScore: integer("posture_score"),
  bodyFatEstimate: real("body_fat_estimate"),
  focusAreas: text("focus_areas").array(), // ['core_strength', 'posture', 'flexibility']
  notes: text("notes"),
  consentGiven: boolean("consent_given").default(false),
  createdAt: timestamp("created_at").default(sql`CURRENT_TIMESTAMP`).notNull(),
});

// Exercises - the exercise library
export const exercises = pgTable("exercises", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  category: text("category").notNull(), // 'strength' | 'mobility' | 'cardio' | 'flexibility' | 'balance'
  muscleGroups: text("muscle_groups").array(),
  difficulty: text("difficulty").notNull(), // 'beginner' | 'intermediate' | 'advanced'
  isLowImpact: boolean("is_low_impact").default(false),
  isChairBased: boolean("is_chair_based").default(false),
  instructions: text("instructions"),
  videoUrl: text("video_url"),
});

// Skill tree nodes
export const skillTreeNodes = pgTable("skill_tree_nodes", {
  id: serial("id").primaryKey(),
  exerciseId: integer("exercise_id").references(() => exercises.id),
  name: text("name").notNull(),
  category: text("category").notNull(),
  level: integer("level").notNull().default(1),
  parentNodeId: integer("parent_node_id"),
  xpRequired: integer("xp_required").default(0),
  description: text("description"),
  positionX: real("position_x").default(0),
  positionY: real("position_y").default(0),
  isFundamental: boolean("is_fundamental").default(false),
  isTargetSkill: boolean("is_target_skill").default(false),
});

// User skill tree progress
export const userSkillProgress = pgTable("user_skill_progress", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  nodeId: integer("node_id").notNull().references(() => skillTreeNodes.id),
  isUnlocked: boolean("is_unlocked").default(false),
  xpEarned: integer("xp_earned").default(0),
  completedAt: timestamp("completed_at"),
});

// Workout schedules
export const workoutSchedules = pgTable("workout_schedules", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  date: timestamp("date").notNull(),
  workoutType: text("workout_type").notNull(), // 'strength' | 'cardio' | 'mobility' | 'rest' | 'check_in'
  title: text("title").notNull(),
  description: text("description"),
  duration: integer("duration"), // minutes
  isCompleted: boolean("is_completed").default(false),
  completedAt: timestamp("completed_at"),
  exercises: json("exercises"), // Array of exercise details
  skillNodeId: integer("skill_node_id").references(() => skillTreeNodes.id), // Link to skill tree for XP tracking
  xpReward: integer("xp_reward").default(25), // XP earned when completed
});

// Nutrition logs
export const nutritionLogs = pgTable("nutrition_logs", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  mealDescription: text("meal_description").notNull(),
  calories: integer("calories"),
  protein: real("protein"),
  carbs: real("carbs"),
  fat: real("fat"),
  mealType: text("meal_type"), // 'breakfast' | 'lunch' | 'dinner' | 'snack'
  loggedAt: timestamp("logged_at").default(sql`CURRENT_TIMESTAMP`).notNull(),
});

// Chat conversations
export const conversations = pgTable("conversations", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  createdAt: timestamp("created_at").default(sql`CURRENT_TIMESTAMP`).notNull(),
});

// Chat messages
export const messages = pgTable("messages", {
  id: serial("id").primaryKey(),
  conversationId: integer("conversation_id").notNull().references(() => conversations.id, { onDelete: "cascade" }),
  role: text("role").notNull(), // 'user' | 'assistant'
  content: text("content").notNull(),
  createdAt: timestamp("created_at").default(sql`CURRENT_TIMESTAMP`).notNull(),
});

// Weight tracking
export const weightLogs = pgTable("weight_logs", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  weightKg: real("weight_kg").notNull(),
  loggedAt: timestamp("logged_at").default(sql`CURRENT_TIMESTAMP`).notNull(),
});

// Relations
export const usersRelations = relations(users, ({ one, many }) => ({
  profile: one(profiles, { fields: [users.id], references: [profiles.userId] }),
  bodyScans: many(bodyScans),
  skillProgress: many(userSkillProgress),
  workoutSchedules: many(workoutSchedules),
  nutritionLogs: many(nutritionLogs),
  conversations: many(conversations),
  weightLogs: many(weightLogs),
}));

export const profilesRelations = relations(profiles, ({ one }) => ({
  user: one(users, { fields: [profiles.userId], references: [users.id] }),
}));

export const conversationsRelations = relations(conversations, ({ one, many }) => ({
  user: one(users, { fields: [conversations.userId], references: [users.id] }),
  messages: many(messages),
}));

export const messagesRelations = relations(messages, ({ one }) => ({
  conversation: one(conversations, { fields: [messages.conversationId], references: [conversations.id] }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertProfileSchema = createInsertSchema(profiles).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertBodyScanSchema = createInsertSchema(bodyScans).omit({
  id: true,
  createdAt: true,
});

export const insertExerciseSchema = createInsertSchema(exercises).omit({
  id: true,
});

export const insertWorkoutScheduleSchema = createInsertSchema(workoutSchedules).omit({
  id: true,
});

export const insertNutritionLogSchema = createInsertSchema(nutritionLogs).omit({
  id: true,
  loggedAt: true,
});

export const insertConversationSchema = createInsertSchema(conversations).omit({
  id: true,
  createdAt: true,
});

export const insertMessageSchema = createInsertSchema(messages).omit({
  id: true,
  createdAt: true,
});

export const insertWeightLogSchema = createInsertSchema(weightLogs).omit({
  id: true,
  loggedAt: true,
});

// Types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type Profile = typeof profiles.$inferSelect;
export type InsertProfile = z.infer<typeof insertProfileSchema>;
export type BodyScan = typeof bodyScans.$inferSelect;
export type InsertBodyScan = z.infer<typeof insertBodyScanSchema>;
export type Exercise = typeof exercises.$inferSelect;
export type InsertExercise = z.infer<typeof insertExerciseSchema>;
export type SkillTreeNode = typeof skillTreeNodes.$inferSelect;
export type UserSkillProgress = typeof userSkillProgress.$inferSelect;
export type WorkoutSchedule = typeof workoutSchedules.$inferSelect;
export type InsertWorkoutSchedule = z.infer<typeof insertWorkoutScheduleSchema>;
export type NutritionLog = typeof nutritionLogs.$inferSelect;
export type InsertNutritionLog = z.infer<typeof insertNutritionLogSchema>;
export type Conversation = typeof conversations.$inferSelect;
export type InsertConversation = z.infer<typeof insertConversationSchema>;
export type Message = typeof messages.$inferSelect;
export type InsertMessage = z.infer<typeof insertMessageSchema>;
export type WeightLog = typeof weightLogs.$inferSelect;
export type InsertWeightLog = z.infer<typeof insertWeightLogSchema>;
