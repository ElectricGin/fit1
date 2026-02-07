import { db } from "./db";
import { exercises, skillTreeNodes } from "@shared/schema";
import { sql } from "drizzle-orm";

export async function seedDatabase() {
  // Check if exercises already exist
  const existingExercises = await db.select().from(exercises).limit(1);
  if (existingExercises.length > 0) {
    console.log("Database already seeded");
    return;
  }

  console.log("Seeding database with exercises and skill tree nodes...");

  // Seed exercises
  const exerciseData = [
    // Strength - Beginner
    { name: "Push-ups", description: "Classic bodyweight exercise for chest and triceps", category: "strength", muscleGroups: ["chest", "triceps", "shoulders"], difficulty: "beginner", isLowImpact: true, isChairBased: false, instructions: "Start in plank position, lower body until chest nearly touches floor, push back up" },
    { name: "Wall Push-ups", description: "Easier version of push-ups using a wall", category: "strength", muscleGroups: ["chest", "triceps", "shoulders"], difficulty: "beginner", isLowImpact: true, isChairBased: false, instructions: "Stand facing wall, place hands on wall, lean in and push back" },
    { name: "Squats", description: "Fundamental lower body exercise", category: "strength", muscleGroups: ["quadriceps", "glutes", "hamstrings"], difficulty: "beginner", isLowImpact: true, isChairBased: false, instructions: "Stand with feet shoulder-width apart, lower hips back and down, return to standing" },
    { name: "Chair Squats", description: "Assisted squat using a chair for support", category: "strength", muscleGroups: ["quadriceps", "glutes"], difficulty: "beginner", isLowImpact: true, isChairBased: true, instructions: "Stand in front of chair, sit down slowly, stand back up" },
    { name: "Lunges", description: "Single leg exercise for balance and strength", category: "strength", muscleGroups: ["quadriceps", "glutes", "hamstrings"], difficulty: "beginner", isLowImpact: true, isChairBased: false, instructions: "Step forward, lower back knee toward ground, push back to start" },
    
    // Strength - Intermediate
    { name: "Diamond Push-ups", description: "Tricep-focused push-up variation", category: "strength", muscleGroups: ["triceps", "chest"], difficulty: "intermediate", isLowImpact: true, isChairBased: false, instructions: "Form diamond shape with hands, perform push-up" },
    { name: "Bulgarian Split Squats", description: "Advanced single-leg squat", category: "strength", muscleGroups: ["quadriceps", "glutes"], difficulty: "intermediate", isLowImpact: true, isChairBased: false, instructions: "Rear foot elevated, lower front knee to 90 degrees" },
    { name: "Plank", description: "Core stability exercise", category: "strength", muscleGroups: ["core", "shoulders"], difficulty: "intermediate", isLowImpact: true, isChairBased: false, instructions: "Hold body in straight line from head to heels" },
    
    // Cardio
    { name: "Jumping Jacks", description: "Full body cardio exercise", category: "cardio", muscleGroups: ["full_body"], difficulty: "beginner", isLowImpact: false, isChairBased: false, instructions: "Jump while spreading arms and legs, return to start" },
    { name: "March in Place", description: "Low-impact cardio alternative", category: "cardio", muscleGroups: ["legs"], difficulty: "beginner", isLowImpact: true, isChairBased: false, instructions: "Lift knees alternately while standing in place" },
    { name: "High Knees", description: "Intensive cardio exercise", category: "cardio", muscleGroups: ["core", "legs"], difficulty: "intermediate", isLowImpact: false, isChairBased: false, instructions: "Run in place bringing knees high" },
    { name: "Mountain Climbers", description: "Dynamic plank with cardio", category: "cardio", muscleGroups: ["core", "shoulders", "legs"], difficulty: "intermediate", isLowImpact: false, isChairBased: false, instructions: "Alternate driving knees toward chest in plank position" },
    
    // Mobility
    { name: "Neck Rolls", description: "Gentle neck mobility exercise", category: "mobility", muscleGroups: ["neck"], difficulty: "beginner", isLowImpact: true, isChairBased: true, instructions: "Slowly roll head in circles" },
    { name: "Arm Circles", description: "Shoulder mobility warmup", category: "mobility", muscleGroups: ["shoulders"], difficulty: "beginner", isLowImpact: true, isChairBased: true, instructions: "Extend arms and make circular motions" },
    { name: "Hip Circles", description: "Hip joint mobility", category: "mobility", muscleGroups: ["hips"], difficulty: "beginner", isLowImpact: true, isChairBased: false, instructions: "Stand on one leg, circle the other leg" },
    { name: "Cat-Cow Stretch", description: "Spinal mobility exercise", category: "mobility", muscleGroups: ["back", "core"], difficulty: "beginner", isLowImpact: true, isChairBased: false, instructions: "Alternate between arching and rounding spine on all fours" },
    
    // Flexibility
    { name: "Hamstring Stretch", description: "Seated or standing hamstring stretch", category: "flexibility", muscleGroups: ["hamstrings"], difficulty: "beginner", isLowImpact: true, isChairBased: true, instructions: "Extend leg and reach toward toes" },
    { name: "Quad Stretch", description: "Standing quadriceps stretch", category: "flexibility", muscleGroups: ["quadriceps"], difficulty: "beginner", isLowImpact: true, isChairBased: false, instructions: "Pull foot toward glutes while standing" },
    { name: "Chest Stretch", description: "Doorway or wall chest stretch", category: "flexibility", muscleGroups: ["chest"], difficulty: "beginner", isLowImpact: true, isChairBased: false, instructions: "Place arm on door frame, turn body away" },
    { name: "Hip Flexor Stretch", description: "Kneeling hip stretch", category: "flexibility", muscleGroups: ["hip_flexors"], difficulty: "beginner", isLowImpact: true, isChairBased: false, instructions: "Kneel and push hips forward" },
    
    // Balance
    { name: "Single Leg Stand", description: "Basic balance exercise", category: "balance", muscleGroups: ["legs", "core"], difficulty: "beginner", isLowImpact: true, isChairBased: false, instructions: "Stand on one leg for 30 seconds" },
    { name: "Heel-to-Toe Walk", description: "Linear balance exercise", category: "balance", muscleGroups: ["legs"], difficulty: "beginner", isLowImpact: true, isChairBased: false, instructions: "Walk placing heel directly in front of toe" },
    { name: "Tree Pose", description: "Yoga balance pose", category: "balance", muscleGroups: ["legs", "core"], difficulty: "intermediate", isLowImpact: true, isChairBased: false, instructions: "Stand on one leg with other foot on inner thigh" },
    
    // Strength - Advanced
    { name: "Archer Push-ups", description: "Advanced unilateral push-up for explosive upper body strength", category: "strength", muscleGroups: ["chest", "triceps", "shoulders"], difficulty: "advanced", isLowImpact: true, isChairBased: false, instructions: "Start in wide push-up position, shift weight to one arm while extending the other, push back up and alternate" },
    { name: "Pistol Squats", description: "Single-leg squat requiring strength and balance mastery", category: "strength", muscleGroups: ["quadriceps", "glutes", "hamstrings", "core"], difficulty: "advanced", isLowImpact: true, isChairBased: false, instructions: "Stand on one leg, extend the other forward, squat down on the standing leg keeping balance, push back up" },
    { name: "Plank to Push-up", description: "Dynamic core and upper body exercise combining plank and push-up", category: "strength", muscleGroups: ["core", "shoulders", "triceps", "chest"], difficulty: "advanced", isLowImpact: true, isChairBased: false, instructions: "Start in forearm plank, press up to full plank one arm at a time, lower back down and repeat" },
    
    // Cardio - Advanced
    { name: "Burpees", description: "High-intensity full body cardio exercise", category: "cardio", muscleGroups: ["full_body", "core", "legs"], difficulty: "advanced", isLowImpact: false, isChairBased: false, instructions: "From standing, drop to push-up position, perform push-up, jump feet forward, explode upward with arms overhead" },
    { name: "Squat Jumps", description: "Explosive plyometric lower body cardio", category: "cardio", muscleGroups: ["quadriceps", "glutes", "calves"], difficulty: "advanced", isLowImpact: false, isChairBased: false, instructions: "Perform a squat then explode upward into a jump, land softly and repeat" },
    
    // Mobility - Advanced
    { name: "Thread the Needle", description: "Deep thoracic spine rotation stretch", category: "mobility", muscleGroups: ["back", "shoulders", "core"], difficulty: "intermediate", isLowImpact: true, isChairBased: false, instructions: "From all fours, slide one arm under body rotating spine, reach back up toward ceiling and repeat" },
    { name: "World's Greatest Stretch", description: "Multi-joint mobility flow hitting all major areas", category: "mobility", muscleGroups: ["hips", "hamstrings", "back", "shoulders"], difficulty: "advanced", isLowImpact: true, isChairBased: false, instructions: "From lunge position, place both hands inside front foot, rotate torso opening chest toward front leg, return and switch" },
    
    // Flexibility - Advanced
    { name: "Pigeon Pose", description: "Deep hip opener targeting hip flexors and glutes", category: "flexibility", muscleGroups: ["hip_flexors", "glutes", "hips"], difficulty: "intermediate", isLowImpact: true, isChairBased: false, instructions: "From all fours, slide one knee forward and extend opposite leg back, lower torso over front leg" },
    { name: "Standing Forward Fold", description: "Full posterior chain stretch with gravity assistance", category: "flexibility", muscleGroups: ["hamstrings", "back", "calves"], difficulty: "intermediate", isLowImpact: true, isChairBased: false, instructions: "Stand with feet hip-width apart, hinge at hips and fold torso toward legs, let arms hang or hold elbows" },
    
    // Balance - Advanced
    { name: "Warrior III Pose", description: "Advanced single-leg balance requiring full body engagement", category: "balance", muscleGroups: ["legs", "core", "back", "glutes"], difficulty: "advanced", isLowImpact: true, isChairBased: false, instructions: "Stand on one leg, hinge forward at hips extending other leg behind, arms forward creating a T-shape, hold" },
    { name: "Single Leg Deadlift", description: "Balance and posterior chain exercise combining strength and stability", category: "balance", muscleGroups: ["hamstrings", "glutes", "core", "legs"], difficulty: "advanced", isLowImpact: true, isChairBased: false, instructions: "Stand on one leg, hinge forward at hips reaching toward ground while extending free leg behind, return to standing" },
  ];

  const insertedExercises = await db.insert(exercises).values(exerciseData).returning();
  console.log(`Inserted ${insertedExercises.length} exercises`);

  // Seed skill tree nodes
  const skillTreeData = [
    // Strength Tree
    { name: "Push-ups", category: "strength", level: 1, xpRequired: 100, description: "Master the foundation of upper body strength", exerciseId: insertedExercises[0].id },
    { name: "Wall Push-ups", category: "strength", level: 1, xpRequired: 50, description: "Perfect for beginners or warm-ups", exerciseId: insertedExercises[1].id },
    { name: "Squats", category: "strength", level: 1, xpRequired: 100, description: "Build strong legs and glutes", exerciseId: insertedExercises[2].id },
    { name: "Chair Squats", category: "strength", level: 1, xpRequired: 50, description: "Assisted squatting with perfect form", exerciseId: insertedExercises[3].id },
    { name: "Lunges", category: "strength", level: 1, xpRequired: 100, description: "Single leg strength and balance", exerciseId: insertedExercises[4].id },
    { name: "Diamond Push-ups", category: "strength", level: 2, xpRequired: 200, description: "Advanced tricep targeting", exerciseId: insertedExercises[5].id, parentNodeId: 1 },
    { name: "Bulgarian Split Squats", category: "strength", level: 2, xpRequired: 200, description: "Elite single-leg training", exerciseId: insertedExercises[6].id, parentNodeId: 3 },
    { name: "Plank", category: "strength", level: 2, xpRequired: 150, description: "Core stability mastery", exerciseId: insertedExercises[7].id },
    
    // Cardio Tree
    { name: "Jumping Jacks", category: "cardio", level: 1, xpRequired: 80, description: "Classic full-body cardio", exerciseId: insertedExercises[8].id },
    { name: "March in Place", category: "cardio", level: 1, xpRequired: 60, description: "Low-impact cardio option", exerciseId: insertedExercises[9].id },
    { name: "High Knees", category: "cardio", level: 2, xpRequired: 150, description: "Intensive cardio training", exerciseId: insertedExercises[10].id, parentNodeId: 9 },
    { name: "Mountain Climbers", category: "cardio", level: 2, xpRequired: 180, description: "Full body cardio challenge", exerciseId: insertedExercises[11].id, parentNodeId: 9 },
    
    // Mobility Tree
    { name: "Neck Rolls", category: "mobility", level: 1, xpRequired: 40, description: "Release neck tension", exerciseId: insertedExercises[12].id },
    { name: "Arm Circles", category: "mobility", level: 1, xpRequired: 40, description: "Improve shoulder mobility", exerciseId: insertedExercises[13].id },
    { name: "Hip Circles", category: "mobility", level: 1, xpRequired: 60, description: "Free up tight hips", exerciseId: insertedExercises[14].id },
    { name: "Cat-Cow Stretch", category: "mobility", level: 2, xpRequired: 80, description: "Spinal flexibility flow", exerciseId: insertedExercises[15].id, parentNodeId: 13 },
    
    // Flexibility Tree
    { name: "Hamstring Stretch", category: "flexibility", level: 1, xpRequired: 50, description: "Lengthen tight hamstrings", exerciseId: insertedExercises[16].id },
    { name: "Quad Stretch", category: "flexibility", level: 1, xpRequired: 50, description: "Open up the front of legs", exerciseId: insertedExercises[17].id },
    { name: "Chest Stretch", category: "flexibility", level: 1, xpRequired: 50, description: "Counter desk posture", exerciseId: insertedExercises[18].id },
    { name: "Hip Flexor Stretch", category: "flexibility", level: 2, xpRequired: 80, description: "Deep hip flexibility", exerciseId: insertedExercises[19].id, parentNodeId: 17 },
    
    // Balance Tree
    { name: "Single Leg Stand", category: "balance", level: 1, xpRequired: 60, description: "Foundation of balance", exerciseId: insertedExercises[20].id },
    { name: "Heel-to-Toe Walk", category: "balance", level: 1, xpRequired: 70, description: "Linear balance challenge", exerciseId: insertedExercises[21].id },
    { name: "Tree Pose", category: "balance", level: 2, xpRequired: 120, description: "Advanced yoga balance", exerciseId: insertedExercises[22].id, parentNodeId: 21 },
    
    // Strength Tree - Level 3
    { name: "Archer Push-ups", category: "strength", level: 3, xpRequired: 300, description: "Unilateral upper body mastery", exerciseId: insertedExercises[23].id, parentNodeId: 6 },
    { name: "Pistol Squats", category: "strength", level: 3, xpRequired: 350, description: "Ultimate single-leg strength", exerciseId: insertedExercises[24].id, parentNodeId: 7 },
    { name: "Plank to Push-up", category: "strength", level: 3, xpRequired: 280, description: "Dynamic core and upper body power", exerciseId: insertedExercises[25].id, parentNodeId: 8 },
    
    // Cardio Tree - Level 3
    { name: "Burpees", category: "cardio", level: 3, xpRequired: 300, description: "Peak cardio intensity", exerciseId: insertedExercises[26].id, parentNodeId: 11 },
    { name: "Squat Jumps", category: "cardio", level: 3, xpRequired: 280, description: "Explosive plyometric power", exerciseId: insertedExercises[27].id, parentNodeId: 12 },
    
    // Mobility Tree - Level 3
    { name: "Thread the Needle", category: "mobility", level: 3, xpRequired: 250, description: "Deep spinal rotation mastery", exerciseId: insertedExercises[28].id, parentNodeId: 16 },
    { name: "World's Greatest Stretch", category: "mobility", level: 3, xpRequired: 280, description: "Full-body mobility flow", exerciseId: insertedExercises[29].id, parentNodeId: 16 },
    
    // Flexibility Tree - Level 3
    { name: "Pigeon Pose", category: "flexibility", level: 3, xpRequired: 250, description: "Deep hip opening mastery", exerciseId: insertedExercises[30].id, parentNodeId: 20 },
    { name: "Standing Forward Fold", category: "flexibility", level: 3, xpRequired: 250, description: "Full posterior chain flexibility", exerciseId: insertedExercises[31].id, parentNodeId: 20 },
    
    // Balance Tree - Level 3
    { name: "Warrior III Pose", category: "balance", level: 3, xpRequired: 300, description: "Advanced balance mastery", exerciseId: insertedExercises[32].id, parentNodeId: 23 },
    { name: "Single Leg Deadlift", category: "balance", level: 3, xpRequired: 250, description: "Strength and balance fusion", exerciseId: insertedExercises[33].id, parentNodeId: 23 },
  ];

  const insertedNodes = await db.insert(skillTreeNodes).values(skillTreeData).returning();
  console.log(`Inserted ${insertedNodes.length} skill tree nodes`);

  console.log("Database seeding complete!");
}
