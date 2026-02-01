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

  // Seed exercises with detailed instructions
  const exerciseData = [
    // Strength - Push progression
    { 
      name: "Wall Push-ups", 
      description: "Perfect for beginners - builds foundational pushing strength using a wall for support", 
      category: "strength", 
      muscleGroups: ["chest", "triceps", "shoulders"], 
      difficulty: "beginner", 
      isLowImpact: true, 
      isChairBased: false, 
      instructions: "1. Stand about arm's length from a wall\n2. Place your palms flat on the wall at shoulder height and shoulder-width apart\n3. Keep your body straight from head to heels\n4. Bend your elbows and lean toward the wall\n5. Push back to the starting position\n6. Perform 10-15 repetitions for 3 sets" 
    },
    { 
      name: "Incline Push-ups", 
      description: "Intermediate step between wall and floor push-ups using an elevated surface", 
      category: "strength", 
      muscleGroups: ["chest", "triceps", "shoulders"], 
      difficulty: "beginner", 
      isLowImpact: true, 
      isChairBased: false, 
      instructions: "1. Place hands on a sturdy elevated surface (bench, stairs, or chair)\n2. Walk feet back until body forms a straight line\n3. Lower chest toward the surface by bending elbows\n4. Keep elbows at 45-degree angle from body\n5. Push back up to starting position\n6. Perform 10-12 reps for 3 sets" 
    },
    { 
      name: "Knee Push-ups", 
      description: "Modified push-up with knees on ground - great progression toward full push-ups", 
      category: "strength", 
      muscleGroups: ["chest", "triceps", "shoulders"], 
      difficulty: "beginner", 
      isLowImpact: true, 
      isChairBased: false, 
      instructions: "1. Start on hands and knees with hands shoulder-width apart\n2. Walk hands forward so hips drop and body is straight from knees to shoulders\n3. Lower chest toward floor by bending elbows\n4. Keep core tight and don't let hips sag\n5. Push back up to starting position\n6. Perform 10-15 reps for 3 sets" 
    },
    { 
      name: "Push-ups", 
      description: "The classic bodyweight exercise - builds complete upper body pushing strength", 
      category: "strength", 
      muscleGroups: ["chest", "triceps", "shoulders", "core"], 
      difficulty: "intermediate", 
      isLowImpact: true, 
      isChairBased: false, 
      instructions: "1. Start in a plank position with hands slightly wider than shoulder-width\n2. Keep body in a straight line from head to heels\n3. Lower chest toward floor by bending elbows to 90 degrees\n4. Keep elbows at 45-degree angle from your body\n5. Push through palms to return to start\n6. Perform 8-15 reps for 3-4 sets" 
    },
    { 
      name: "Diamond Push-ups", 
      description: "Advanced tricep-focused push-up with hands close together", 
      category: "strength", 
      muscleGroups: ["triceps", "chest", "shoulders"], 
      difficulty: "advanced", 
      isLowImpact: true, 
      isChairBased: false, 
      instructions: "1. Get into push-up position\n2. Bring hands together directly under chest, forming a diamond shape with thumbs and index fingers\n3. Lower chest toward your hands\n4. Keep elbows close to your sides\n5. Push back up to starting position\n6. Perform 8-12 reps for 3 sets" 
    },
    { 
      name: "Archer Push-ups", 
      description: "Unilateral push-up that shifts weight to one arm - builds toward one-arm push-ups", 
      category: "strength", 
      muscleGroups: ["chest", "triceps", "shoulders", "core"], 
      difficulty: "advanced", 
      isLowImpact: true, 
      isChairBased: false, 
      instructions: "1. Start in a wide push-up position with arms extended to sides\n2. Shift your body toward one hand while keeping the other arm straight\n3. Lower yourself toward the bent arm side\n4. Push back up and return to center\n5. Repeat on the other side\n6. Perform 5-8 reps per side for 3 sets" 
    },

    // Strength - Squat progression
    { 
      name: "Chair Squats", 
      description: "Beginner squat using a chair for guidance and support", 
      category: "strength", 
      muscleGroups: ["quadriceps", "glutes"], 
      difficulty: "beginner", 
      isLowImpact: true, 
      isChairBased: true, 
      instructions: "1. Stand in front of a sturdy chair with feet shoulder-width apart\n2. Extend arms in front for balance\n3. Push hips back and lower slowly as if sitting down\n4. Lightly touch the chair seat, then stand back up\n5. Drive through heels to stand\n6. Perform 10-15 reps for 3 sets" 
    },
    { 
      name: "Bodyweight Squats", 
      description: "The fundamental lower body movement pattern", 
      category: "strength", 
      muscleGroups: ["quadriceps", "glutes", "hamstrings"], 
      difficulty: "beginner", 
      isLowImpact: true, 
      isChairBased: false, 
      instructions: "1. Stand with feet shoulder-width apart, toes slightly outward\n2. Keep chest up and core engaged\n3. Push hips back and bend knees as if sitting into a chair\n4. Lower until thighs are parallel to ground (or as low as comfortable)\n5. Keep knees tracking over toes\n6. Push through heels to stand\n7. Perform 12-15 reps for 3 sets" 
    },
    { 
      name: "Lunges", 
      description: "Single-leg exercise that builds strength, balance and coordination", 
      category: "strength", 
      muscleGroups: ["quadriceps", "glutes", "hamstrings"], 
      difficulty: "intermediate", 
      isLowImpact: true, 
      isChairBased: false, 
      instructions: "1. Stand tall with feet hip-width apart\n2. Step forward with one leg\n3. Lower your body until both knees are at 90-degree angles\n4. Back knee should hover just above the ground\n5. Push through front heel to return to start\n6. Alternate legs\n7. Perform 10-12 reps per leg for 3 sets" 
    },
    { 
      name: "Bulgarian Split Squats", 
      description: "Advanced single-leg exercise with rear foot elevated", 
      category: "strength", 
      muscleGroups: ["quadriceps", "glutes", "hamstrings"], 
      difficulty: "advanced", 
      isLowImpact: true, 
      isChairBased: false, 
      instructions: "1. Stand about 2 feet in front of a bench or chair\n2. Place the top of one foot on the bench behind you\n3. Lower your body by bending the front knee\n4. Keep front knee tracking over toes\n5. Lower until front thigh is parallel to ground\n6. Push through front heel to stand\n7. Perform 8-12 reps per leg for 3 sets" 
    },
    { 
      name: "Pistol Squats", 
      description: "The ultimate single-leg squat requiring strength, balance and mobility", 
      category: "strength", 
      muscleGroups: ["quadriceps", "glutes", "hamstrings", "core"], 
      difficulty: "advanced", 
      isLowImpact: true, 
      isChairBased: false, 
      instructions: "1. Stand on one leg with the other leg extended in front\n2. Extend arms in front for balance\n3. Slowly lower into a squat on one leg\n4. Keep the extended leg off the ground\n5. Go as low as you can with control\n6. Push through heel to stand back up\n7. Perform 3-5 reps per leg for 3 sets" 
    },

    // Core progression
    { 
      name: "Dead Bug", 
      description: "Beginner core exercise that teaches bracing and coordination", 
      category: "strength", 
      muscleGroups: ["core", "hip flexors"], 
      difficulty: "beginner", 
      isLowImpact: true, 
      isChairBased: false, 
      instructions: "1. Lie on your back with arms extended toward ceiling\n2. Lift legs with knees bent at 90 degrees\n3. Press lower back firmly into the floor\n4. Slowly lower opposite arm and leg toward floor\n5. Return to start and repeat on other side\n6. Perform 10-12 reps per side for 3 sets" 
    },
    { 
      name: "Plank", 
      description: "Static core hold that builds endurance and stability", 
      category: "strength", 
      muscleGroups: ["core", "shoulders", "glutes"], 
      difficulty: "intermediate", 
      isLowImpact: true, 
      isChairBased: false, 
      instructions: "1. Start on forearms and toes with body in straight line\n2. Keep elbows directly under shoulders\n3. Squeeze glutes and core to maintain flat back\n4. Don't let hips sag or pike up\n5. Keep neck neutral, looking at floor\n6. Hold for 30-60 seconds for 3 sets" 
    },
    { 
      name: "Hollow Body Hold", 
      description: "Gymnastics core exercise that builds strong abs and body tension", 
      category: "strength", 
      muscleGroups: ["core", "hip flexors"], 
      difficulty: "intermediate", 
      isLowImpact: true, 
      isChairBased: false, 
      instructions: "1. Lie on your back with arms extended overhead\n2. Press lower back firmly into floor\n3. Lift shoulders and legs off ground simultaneously\n4. Arms stay by ears, legs stay straight\n5. Your body should form a 'banana' shape\n6. Hold for 20-45 seconds for 3 sets" 
    },
    { 
      name: "L-sit", 
      description: "Advanced isometric hold requiring core strength and hip flexor power", 
      category: "strength", 
      muscleGroups: ["core", "hip flexors", "triceps"], 
      difficulty: "advanced", 
      isLowImpact: true, 
      isChairBased: false, 
      instructions: "1. Sit on floor with legs extended, hands beside hips\n2. Press hands into floor and lift entire body off ground\n3. Keep legs straight and parallel to floor\n4. Maintain tall posture with shoulders down\n5. Start with bent knees if needed\n6. Hold for 10-30 seconds for 3 sets" 
    },

    // Cardio
    { 
      name: "March in Place", 
      description: "Low-impact cardio perfect for beginners or warm-ups", 
      category: "cardio", 
      muscleGroups: ["legs", "core"], 
      difficulty: "beginner", 
      isLowImpact: true, 
      isChairBased: false, 
      instructions: "1. Stand tall with feet hip-width apart\n2. Lift one knee toward chest\n3. Lower and repeat with opposite leg\n4. Swing arms naturally with each step\n5. Keep core engaged throughout\n6. Continue for 1-3 minutes" 
    },
    { 
      name: "Jumping Jacks", 
      description: "Classic cardio exercise that raises heart rate quickly", 
      category: "cardio", 
      muscleGroups: ["full_body"], 
      difficulty: "beginner", 
      isLowImpact: false, 
      isChairBased: false, 
      instructions: "1. Stand with feet together, arms at sides\n2. Jump feet out wide while raising arms overhead\n3. Jump feet back together while lowering arms\n4. Land softly with slight bend in knees\n5. Maintain steady rhythm\n6. Perform for 30-60 seconds" 
    },
    { 
      name: "High Knees", 
      description: "High intensity cardio that strengthens hip flexors", 
      category: "cardio", 
      muscleGroups: ["core", "legs", "hip flexors"], 
      difficulty: "intermediate", 
      isLowImpact: false, 
      isChairBased: false, 
      instructions: "1. Stand tall with feet hip-width apart\n2. Drive one knee up toward chest as high as possible\n3. Quickly switch legs in a running motion\n4. Pump arms opposite to legs\n5. Stay on balls of feet\n6. Perform for 20-30 seconds at high intensity" 
    },
    { 
      name: "Mountain Climbers", 
      description: "Dynamic plank exercise combining cardio and core work", 
      category: "cardio", 
      muscleGroups: ["core", "shoulders", "legs"], 
      difficulty: "intermediate", 
      isLowImpact: false, 
      isChairBased: false, 
      instructions: "1. Start in a high plank position\n2. Drive one knee toward chest\n3. Quickly switch legs, keeping hips low\n4. Maintain plank position throughout\n5. Move as fast as you can with good form\n6. Perform for 20-40 seconds" 
    },
    { 
      name: "Burpees", 
      description: "Full body explosive exercise for maximum cardio benefit", 
      category: "cardio", 
      muscleGroups: ["full_body"], 
      difficulty: "advanced", 
      isLowImpact: false, 
      isChairBased: false, 
      instructions: "1. Stand with feet shoulder-width apart\n2. Drop into a squat and place hands on floor\n3. Jump feet back into plank position\n4. Perform a push-up (optional)\n5. Jump feet forward to hands\n6. Explode up into a jump with arms overhead\n7. Perform 8-15 reps" 
    },

    // Mobility
    { 
      name: "Neck Rolls", 
      description: "Gentle mobility exercise to release neck tension", 
      category: "mobility", 
      muscleGroups: ["neck"], 
      difficulty: "beginner", 
      isLowImpact: true, 
      isChairBased: true, 
      instructions: "1. Sit or stand with good posture\n2. Drop chin toward chest\n3. Slowly roll head to one shoulder\n4. Continue to roll head back (gently)\n5. Roll to other shoulder\n6. Complete full circles slowly\n7. Perform 5-10 circles each direction" 
    },
    { 
      name: "Arm Circles", 
      description: "Shoulder mobility and warm-up exercise", 
      category: "mobility", 
      muscleGroups: ["shoulders"], 
      difficulty: "beginner", 
      isLowImpact: true, 
      isChairBased: true, 
      instructions: "1. Stand with arms extended to sides at shoulder height\n2. Make small circles with arms\n3. Gradually increase circle size\n4. Reverse direction\n5. Keep shoulders down, away from ears\n6. Perform 15-20 circles each direction" 
    },
    { 
      name: "Hip Circles", 
      description: "Opens up hip joints and improves range of motion", 
      category: "mobility", 
      muscleGroups: ["hips"], 
      difficulty: "beginner", 
      isLowImpact: true, 
      isChairBased: false, 
      instructions: "1. Stand on one leg, hold onto something for balance if needed\n2. Lift other knee to hip height\n3. Open knee out to side in circular motion\n4. Bring knee back around to front\n5. Keep circles controlled and smooth\n6. Perform 10 circles each direction per leg" 
    },
    { 
      name: "Cat-Cow Stretch", 
      description: "Spinal mobility flow that loosens the entire back", 
      category: "mobility", 
      muscleGroups: ["back", "core"], 
      difficulty: "beginner", 
      isLowImpact: true, 
      isChairBased: false, 
      instructions: "1. Start on hands and knees (tabletop position)\n2. Cow: Drop belly toward floor, lift head and tailbone\n3. Cat: Round spine toward ceiling, tuck chin and tailbone\n4. Flow smoothly between positions\n5. Coordinate with breath: inhale for cow, exhale for cat\n6. Perform 10-15 cycles" 
    },

    // Flexibility
    { 
      name: "Hamstring Stretch", 
      description: "Essential stretch for the back of the legs", 
      category: "flexibility", 
      muscleGroups: ["hamstrings"], 
      difficulty: "beginner", 
      isLowImpact: true, 
      isChairBased: true, 
      instructions: "1. Sit on edge of chair with one leg extended\n2. Keep extended leg straight with heel on floor\n3. Hinge forward at hips with flat back\n4. Reach toward toes until you feel a stretch\n5. Hold for 30-60 seconds\n6. Repeat on other leg" 
    },
    { 
      name: "Quad Stretch", 
      description: "Standing stretch for the front of the thigh", 
      category: "flexibility", 
      muscleGroups: ["quadriceps"], 
      difficulty: "beginner", 
      isLowImpact: true, 
      isChairBased: false, 
      instructions: "1. Stand on one leg, hold onto something for balance\n2. Bend other knee and grab ankle behind you\n3. Pull heel toward glute\n4. Keep knees together and hips square\n5. Stand tall, don't lean forward\n6. Hold 30-60 seconds per leg" 
    },
    { 
      name: "Hip Flexor Stretch", 
      description: "Kneeling stretch that opens tight hip flexors from sitting", 
      category: "flexibility", 
      muscleGroups: ["hip_flexors"], 
      difficulty: "beginner", 
      isLowImpact: true, 
      isChairBased: false, 
      instructions: "1. Kneel on one knee with other foot flat in front\n2. Front knee should be at 90 degrees\n3. Tuck tailbone and squeeze glute of kneeling leg\n4. Shift hips forward until you feel stretch in front of hip\n5. Keep torso upright\n6. Hold 30-60 seconds per side" 
    },
    { 
      name: "Pigeon Pose", 
      description: "Deep hip opener that stretches glutes and hip rotators", 
      category: "flexibility", 
      muscleGroups: ["glutes", "hips"], 
      difficulty: "intermediate", 
      isLowImpact: true, 
      isChairBased: false, 
      instructions: "1. Start on hands and knees\n2. Bring right knee forward behind right wrist\n3. Extend left leg straight behind you\n4. Square hips toward floor\n5. Walk hands forward and lower torso\n6. Hold 1-2 minutes per side" 
    },

    // Balance
    { 
      name: "Single Leg Stand", 
      description: "Foundation balance exercise - stand on one leg", 
      category: "balance", 
      muscleGroups: ["legs", "core"], 
      difficulty: "beginner", 
      isLowImpact: true, 
      isChairBased: false, 
      instructions: "1. Stand near a wall or chair for support if needed\n2. Shift weight to one leg\n3. Lift other foot slightly off ground\n4. Keep standing leg slightly bent\n5. Focus on a fixed point ahead\n6. Hold 30-60 seconds per leg" 
    },
    { 
      name: "Heel-to-Toe Walk", 
      description: "Walking balance exercise in a straight line", 
      category: "balance", 
      muscleGroups: ["legs", "core"], 
      difficulty: "beginner", 
      isLowImpact: true, 
      isChairBased: false, 
      instructions: "1. Find an open space or hallway\n2. Place heel of one foot directly in front of other foot's toes\n3. Take a step, placing next heel directly in front\n4. Keep arms out to sides for balance\n5. Focus on a point ahead\n6. Walk 10-20 steps" 
    },
    { 
      name: "Tree Pose", 
      description: "Classic yoga balance pose with foot on inner thigh", 
      category: "balance", 
      muscleGroups: ["legs", "core", "hips"], 
      difficulty: "intermediate", 
      isLowImpact: true, 
      isChairBased: false, 
      instructions: "1. Stand on one leg\n2. Place sole of other foot on inner thigh or calf (not knee)\n3. Bring hands to heart center or extend overhead\n4. Press foot and leg into each other\n5. Keep hips square\n6. Hold 30-60 seconds per side" 
    },
  ];

  const insertedExercises = await db.insert(exercises).values(exerciseData).returning();
  console.log(`Inserted ${insertedExercises.length} exercises`);

  // Define skill tree with visual positions
  // Each category has its own tree with nodes arranged for visual display
  const skillTreeData = [
    // STRENGTH - Push progression (left side)
    { name: "Wall Push-ups", category: "strength", level: 1, xpRequired: 50, description: "The starting point for upper body pushing strength", exerciseId: insertedExercises[0].id, positionX: 100, positionY: 100, isFundamental: true },
    { name: "Incline Push-ups", category: "strength", level: 1, xpRequired: 75, description: "Progress from walls to elevated surfaces", exerciseId: insertedExercises[1].id, parentNodeId: 1, positionX: 100, positionY: 200 },
    { name: "Knee Push-ups", category: "strength", level: 2, xpRequired: 100, description: "Getting closer to full push-ups", exerciseId: insertedExercises[2].id, parentNodeId: 2, positionX: 100, positionY: 300 },
    { name: "Push-ups", category: "strength", level: 2, xpRequired: 150, description: "The classic bodyweight pushing exercise", exerciseId: insertedExercises[3].id, parentNodeId: 3, positionX: 100, positionY: 400, isFundamental: true },
    { name: "Diamond Push-ups", category: "strength", level: 3, xpRequired: 200, description: "Target your triceps with close hand placement", exerciseId: insertedExercises[4].id, parentNodeId: 4, positionX: 50, positionY: 500 },
    { name: "Archer Push-ups", category: "strength", level: 3, xpRequired: 250, description: "Path toward one-arm push-ups", exerciseId: insertedExercises[5].id, parentNodeId: 4, positionX: 150, positionY: 500, isTargetSkill: true },

    // STRENGTH - Squat progression (center)
    { name: "Chair Squats", category: "strength", level: 1, xpRequired: 50, description: "Learn proper squat form with support", exerciseId: insertedExercises[6].id, positionX: 300, positionY: 100, isFundamental: true },
    { name: "Bodyweight Squats", category: "strength", level: 1, xpRequired: 100, description: "The fundamental lower body exercise", exerciseId: insertedExercises[7].id, parentNodeId: 7, positionX: 300, positionY: 200 },
    { name: "Lunges", category: "strength", level: 2, xpRequired: 150, description: "Build unilateral leg strength", exerciseId: insertedExercises[8].id, parentNodeId: 8, positionX: 250, positionY: 300 },
    { name: "Bulgarian Split Squats", category: "strength", level: 3, xpRequired: 200, description: "Advanced single-leg training", exerciseId: insertedExercises[9].id, parentNodeId: 9, positionX: 200, positionY: 400 },
    { name: "Pistol Squats", category: "strength", level: 3, xpRequired: 300, description: "The ultimate single-leg squat", exerciseId: insertedExercises[10].id, parentNodeId: 8, positionX: 350, positionY: 400, isTargetSkill: true },

    // STRENGTH - Core progression (right side)
    { name: "Dead Bug", category: "strength", level: 1, xpRequired: 50, description: "Learn to brace your core properly", exerciseId: insertedExercises[11].id, positionX: 500, positionY: 100, isFundamental: true },
    { name: "Plank", category: "strength", level: 2, xpRequired: 100, description: "Build core endurance and stability", exerciseId: insertedExercises[12].id, parentNodeId: 12, positionX: 500, positionY: 200 },
    { name: "Hollow Body Hold", category: "strength", level: 2, xpRequired: 150, description: "Gymnastics core strength", exerciseId: insertedExercises[13].id, parentNodeId: 13, positionX: 500, positionY: 300 },
    { name: "L-sit", category: "strength", level: 3, xpRequired: 250, description: "Advanced isometric core strength", exerciseId: insertedExercises[14].id, parentNodeId: 14, positionX: 500, positionY: 400, isTargetSkill: true },

    // CARDIO progression
    { name: "March in Place", category: "cardio", level: 1, xpRequired: 40, description: "Start your cardio journey", exerciseId: insertedExercises[15].id, positionX: 100, positionY: 100, isFundamental: true },
    { name: "Jumping Jacks", category: "cardio", level: 1, xpRequired: 60, description: "Classic full-body cardio", exerciseId: insertedExercises[16].id, parentNodeId: 16, positionX: 100, positionY: 200 },
    { name: "High Knees", category: "cardio", level: 2, xpRequired: 100, description: "Increase intensity and hip flexor work", exerciseId: insertedExercises[17].id, parentNodeId: 17, positionX: 50, positionY: 300 },
    { name: "Mountain Climbers", category: "cardio", level: 2, xpRequired: 120, description: "Combine cardio and core", exerciseId: insertedExercises[18].id, parentNodeId: 17, positionX: 150, positionY: 300 },
    { name: "Burpees", category: "cardio", level: 3, xpRequired: 200, description: "The ultimate full-body cardio", exerciseId: insertedExercises[19].id, parentNodeId: 18, positionX: 100, positionY: 400, isTargetSkill: true },

    // MOBILITY progression
    { name: "Neck Rolls", category: "mobility", level: 1, xpRequired: 30, description: "Release neck tension", exerciseId: insertedExercises[20].id, positionX: 100, positionY: 100, isFundamental: true },
    { name: "Arm Circles", category: "mobility", level: 1, xpRequired: 30, description: "Warm up shoulders", exerciseId: insertedExercises[21].id, positionX: 200, positionY: 100, isFundamental: true },
    { name: "Hip Circles", category: "mobility", level: 1, xpRequired: 40, description: "Open up tight hips", exerciseId: insertedExercises[22].id, positionX: 300, positionY: 100, isFundamental: true },
    { name: "Cat-Cow Stretch", category: "mobility", level: 2, xpRequired: 60, description: "Flow through spinal mobility", exerciseId: insertedExercises[23].id, parentNodeId: 23, positionX: 200, positionY: 200 },

    // FLEXIBILITY progression  
    { name: "Hamstring Stretch", category: "flexibility", level: 1, xpRequired: 40, description: "Lengthen tight hamstrings", exerciseId: insertedExercises[24].id, positionX: 100, positionY: 100, isFundamental: true },
    { name: "Quad Stretch", category: "flexibility", level: 1, xpRequired: 40, description: "Open up the front of legs", exerciseId: insertedExercises[25].id, positionX: 200, positionY: 100, isFundamental: true },
    { name: "Hip Flexor Stretch", category: "flexibility", level: 1, xpRequired: 50, description: "Counter the effects of sitting", exerciseId: insertedExercises[26].id, positionX: 300, positionY: 100, isFundamental: true },
    { name: "Pigeon Pose", category: "flexibility", level: 2, xpRequired: 80, description: "Deep hip and glute opener", exerciseId: insertedExercises[27].id, parentNodeId: 27, positionX: 200, positionY: 200, isTargetSkill: true },

    // BALANCE progression
    { name: "Single Leg Stand", category: "balance", level: 1, xpRequired: 50, description: "Foundation of balance", exerciseId: insertedExercises[28].id, positionX: 150, positionY: 100, isFundamental: true },
    { name: "Heel-to-Toe Walk", category: "balance", level: 1, xpRequired: 60, description: "Linear balance challenge", exerciseId: insertedExercises[29].id, parentNodeId: 29, positionX: 150, positionY: 200 },
    { name: "Tree Pose", category: "balance", level: 2, xpRequired: 100, description: "Classic yoga balance pose", exerciseId: insertedExercises[30].id, parentNodeId: 30, positionX: 150, positionY: 300, isTargetSkill: true },
  ];

  const insertedNodes = await db.insert(skillTreeNodes).values(skillTreeData).returning();
  console.log(`Inserted ${insertedNodes.length} skill tree nodes`);

  console.log("Database seeding complete!");
}
