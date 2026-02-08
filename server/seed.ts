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
    { name: "Push-ups", description: "Classic bodyweight exercise for chest and triceps", category: "strength", muscleGroups: ["chest", "triceps", "shoulders"], difficulty: "beginner", isLowImpact: true, isChairBased: false, instructions: "1. Start in a high plank position with hands slightly wider than shoulder-width apart.\n2. Keep your body in a straight line from head to heels.\n3. Lower your body by bending your elbows until your chest nearly touches the floor.\n4. Push back up to the starting position by extending your arms.\n5. Keep your core engaged throughout the movement.\n6. Repeat for the desired number of reps.", videoUrl: "https://www.youtube.com/watch?v=IODxDxX7oi4" },
    { name: "Wall Push-ups", description: "Easier version of push-ups using a wall", category: "strength", muscleGroups: ["chest", "triceps", "shoulders"], difficulty: "beginner", isLowImpact: true, isChairBased: false, instructions: "1. Stand about arm's length away from a wall.\n2. Place your hands flat on the wall at shoulder height and shoulder-width apart.\n3. Lean your body toward the wall by bending your elbows.\n4. Push yourself back to the starting position.\n5. Keep your body in a straight line throughout.\n6. Repeat for the desired number of reps.", videoUrl: "https://www.youtube.com/watch?v=a6YHbXD2XlU" },
    { name: "Squats", description: "Fundamental lower body exercise", category: "strength", muscleGroups: ["quadriceps", "glutes", "hamstrings"], difficulty: "beginner", isLowImpact: true, isChairBased: false, instructions: "1. Stand with feet shoulder-width apart, toes slightly pointed out.\n2. Keep your chest up and core engaged.\n3. Push your hips back and bend your knees to lower down.\n4. Go as low as comfortable while keeping heels on the ground.\n5. Drive through your heels to stand back up.\n6. Squeeze your glutes at the top.", videoUrl: "https://www.youtube.com/watch?v=aclHkVaku9U" },
    { name: "Chair Squats", description: "Assisted squat using a chair for support", category: "strength", muscleGroups: ["quadriceps", "glutes"], difficulty: "beginner", isLowImpact: true, isChairBased: true, instructions: "1. Stand in front of a sturdy chair with feet shoulder-width apart.\n2. Extend your arms forward for balance.\n3. Slowly lower yourself until you lightly touch the chair seat.\n4. Pause briefly, then push through your heels to stand back up.\n5. Keep your knees tracking over your toes.\n6. Repeat for the desired number of reps.", videoUrl: "https://www.youtube.com/watch?v=MVMYnJEScqE" },
    { name: "Lunges", description: "Single leg exercise for balance and strength", category: "strength", muscleGroups: ["quadriceps", "glutes", "hamstrings"], difficulty: "beginner", isLowImpact: true, isChairBased: false, instructions: "1. Stand tall with feet hip-width apart.\n2. Take a big step forward with one leg.\n3. Lower your body until both knees form 90-degree angles.\n4. Keep your front knee above your ankle, not past your toes.\n5. Push through your front heel to return to standing.\n6. Alternate legs and repeat.", videoUrl: "https://www.youtube.com/watch?v=QOVaHwm-Q6U" },
    
    // Strength - Intermediate
    { name: "Diamond Push-ups", description: "Tricep-focused push-up variation", category: "strength", muscleGroups: ["triceps", "chest"], difficulty: "intermediate", isLowImpact: true, isChairBased: false, instructions: "1. Start in a push-up position.\n2. Place your hands close together under your chest, forming a diamond shape with your index fingers and thumbs.\n3. Keep your body in a straight line.\n4. Lower yourself until your chest nearly touches your hands.\n5. Push back up to the starting position.\n6. Keep your elbows close to your body throughout.", videoUrl: "https://www.youtube.com/watch?v=J0DnG1_S3lg" },
    { name: "Bulgarian Split Squats", description: "Advanced single-leg squat", category: "strength", muscleGroups: ["quadriceps", "glutes"], difficulty: "intermediate", isLowImpact: true, isChairBased: false, instructions: "1. Stand about 2 feet in front of a bench or chair.\n2. Place one foot behind you on the elevated surface.\n3. Lower your body by bending your front knee to 90 degrees.\n4. Keep your torso upright and core engaged.\n5. Push through your front heel to return to standing.\n6. Complete all reps on one side before switching.", videoUrl: "https://www.youtube.com/watch?v=2C-uNgKwPLE" },
    { name: "Plank", description: "Core stability exercise", category: "strength", muscleGroups: ["core", "shoulders"], difficulty: "intermediate", isLowImpact: true, isChairBased: false, instructions: "1. Start in a forearm plank position with elbows under shoulders.\n2. Keep your body in a straight line from head to heels.\n3. Engage your core by pulling your belly button toward your spine.\n4. Don't let your hips sag or pike up.\n5. Breathe steadily throughout the hold.\n6. Hold for 20-60 seconds depending on your level.", videoUrl: "https://www.youtube.com/watch?v=ASdvN_XEl_c" },
    
    // Cardio
    { name: "Jumping Jacks", description: "Full body cardio exercise", category: "cardio", muscleGroups: ["full_body"], difficulty: "beginner", isLowImpact: false, isChairBased: false, instructions: "1. Stand with feet together and arms at your sides.\n2. Jump and spread your feet wider than hip-width apart.\n3. Simultaneously raise your arms overhead.\n4. Jump again to return feet together and arms to sides.\n5. Keep a steady rhythm and land softly.\n6. Continue for the desired duration.", videoUrl: "https://www.youtube.com/watch?v=c4DAnQ6DtF8" },
    { name: "March in Place", description: "Low-impact cardio alternative", category: "cardio", muscleGroups: ["legs"], difficulty: "beginner", isLowImpact: true, isChairBased: false, instructions: "1. Stand tall with feet hip-width apart.\n2. Lift one knee up toward your chest.\n3. Lower it and lift the opposite knee.\n4. Swing your arms naturally as you march.\n5. Keep your core engaged and back straight.\n6. Maintain a steady pace for the desired duration.", videoUrl: "https://www.youtube.com/watch?v=2bLacNqemMo" },
    { name: "High Knees", description: "Intensive cardio exercise", category: "cardio", muscleGroups: ["core", "legs"], difficulty: "intermediate", isLowImpact: false, isChairBased: false, instructions: "1. Stand with feet hip-width apart.\n2. Quickly drive one knee up toward your chest.\n3. Switch legs rapidly, as if running in place.\n4. Pump your arms to match the movement.\n5. Stay on the balls of your feet.\n6. Maintain a fast pace for 20-30 seconds.", videoUrl: "https://www.youtube.com/watch?v=D0PQayMbbUc" },
    { name: "Mountain Climbers", description: "Dynamic plank with cardio", category: "cardio", muscleGroups: ["core", "shoulders", "legs"], difficulty: "intermediate", isLowImpact: false, isChairBased: false, instructions: "1. Start in a high plank position with hands under shoulders.\n2. Drive one knee toward your chest.\n3. Quickly switch legs, extending the bent leg back.\n4. Continue alternating legs at a rapid pace.\n5. Keep your hips level and core tight.\n6. Continue for 20-30 seconds.", videoUrl: "https://www.youtube.com/watch?v=nmwgirgXLYM" },
    
    // Mobility
    { name: "Neck Rolls", description: "Gentle neck mobility exercise", category: "mobility", muscleGroups: ["neck"], difficulty: "beginner", isLowImpact: true, isChairBased: true, instructions: "1. Sit or stand tall with shoulders relaxed.\n2. Slowly drop your chin toward your chest.\n3. Gently roll your head to the right, bringing your ear toward your shoulder.\n4. Continue rolling your head back, then to the left.\n5. Complete a full circle slowly and controlled.\n6. Reverse direction after several rotations.", videoUrl: "https://www.youtube.com/watch?v=Ks8RaaXmnqA" },
    { name: "Arm Circles", description: "Shoulder mobility warmup", category: "mobility", muscleGroups: ["shoulders"], difficulty: "beginner", isLowImpact: true, isChairBased: true, instructions: "1. Stand with arms extended straight out to the sides.\n2. Make small circular motions with your arms.\n3. Gradually increase the size of the circles.\n4. Continue for 15-20 seconds.\n5. Reverse the direction of the circles.\n6. Lower arms and shake them out.", videoUrl: "https://www.youtube.com/watch?v=UY_TrrLbVEM" },
    { name: "Hip Circles", description: "Hip joint mobility", category: "mobility", muscleGroups: ["hips"], difficulty: "beginner", isLowImpact: true, isChairBased: false, instructions: "1. Stand with feet hip-width apart, hands on hips.\n2. Push your hips to the right.\n3. Rotate them forward, then to the left.\n4. Continue in a smooth circular motion.\n5. Complete 10 circles in one direction.\n6. Reverse and repeat in the opposite direction.", videoUrl: "https://www.youtube.com/watch?v=55MYQPGd6MQ" },
    { name: "Cat-Cow Stretch", description: "Spinal mobility exercise", category: "mobility", muscleGroups: ["back", "core"], difficulty: "beginner", isLowImpact: true, isChairBased: false, instructions: "1. Start on hands and knees in a tabletop position.\n2. Inhale and arch your back, lifting your head and tailbone (cow).\n3. Exhale and round your spine, tucking chin and tailbone (cat).\n4. Move slowly and fluidly between positions.\n5. Coordinate your breath with each movement.\n6. Repeat for 8-10 cycles.", videoUrl: "https://www.youtube.com/watch?v=kqnua4rHVVA" },
    
    // Flexibility
    { name: "Hamstring Stretch", description: "Seated or standing hamstring stretch", category: "flexibility", muscleGroups: ["hamstrings"], difficulty: "beginner", isLowImpact: true, isChairBased: true, instructions: "1. Sit on the edge of a chair or on the floor.\n2. Extend one leg straight in front of you.\n3. Keep your back straight and lean forward from the hips.\n4. Reach toward your toes until you feel a gentle stretch.\n5. Hold for 20-30 seconds.\n6. Switch legs and repeat.", videoUrl: "https://www.youtube.com/watch?v=FDwpEdxZ4H4" },
    { name: "Quad Stretch", description: "Standing quadriceps stretch", category: "flexibility", muscleGroups: ["quadriceps"], difficulty: "beginner", isLowImpact: true, isChairBased: false, instructions: "1. Stand tall and hold onto a wall or chair for balance.\n2. Bend one knee and grab your ankle behind you.\n3. Pull your heel gently toward your glutes.\n4. Keep your knees close together.\n5. Hold for 20-30 seconds.\n6. Switch legs and repeat.", videoUrl: "https://www.youtube.com/watch?v=t2bEB2Nq8aw" },
    { name: "Chest Stretch", description: "Doorway or wall chest stretch", category: "flexibility", muscleGroups: ["chest"], difficulty: "beginner", isLowImpact: true, isChairBased: false, instructions: "1. Stand in a doorway with one arm on the door frame.\n2. Position your elbow at shoulder height, bent at 90 degrees.\n3. Step forward through the doorway with the same-side foot.\n4. Rotate your body away from the arm until you feel a stretch.\n5. Hold for 20-30 seconds.\n6. Switch sides and repeat.", videoUrl: "https://www.youtube.com/watch?v=S3TDkmEDIcg" },
    { name: "Hip Flexor Stretch", description: "Kneeling hip stretch", category: "flexibility", muscleGroups: ["hip_flexors"], difficulty: "beginner", isLowImpact: true, isChairBased: false, instructions: "1. Kneel on one knee with the other foot flat in front.\n2. Keep your torso upright and core engaged.\n3. Gently push your hips forward.\n4. You should feel a stretch in the front of your back hip.\n5. Hold for 20-30 seconds.\n6. Switch sides and repeat.", videoUrl: "https://www.youtube.com/watch?v=YQmpO9VT2go" },
    
    // Balance
    { name: "Single Leg Stand", description: "Basic balance exercise", category: "balance", muscleGroups: ["legs", "core"], difficulty: "beginner", isLowImpact: true, isChairBased: false, instructions: "1. Stand tall with feet together near a wall or chair for support.\n2. Shift your weight onto one leg.\n3. Lift the other foot slightly off the ground.\n4. Focus on a fixed point ahead for balance.\n5. Hold for 20-30 seconds.\n6. Switch legs and repeat.", videoUrl: "https://www.youtube.com/watch?v=fROq-ZKP9sQ" },
    { name: "Heel-to-Toe Walk", description: "Linear balance exercise", category: "balance", muscleGroups: ["legs"], difficulty: "beginner", isLowImpact: true, isChairBased: false, instructions: "1. Stand with arms out to the sides for balance.\n2. Place one foot directly in front of the other, heel to toe.\n3. Focus on a point ahead and walk forward.\n4. Take 15-20 steps in a straight line.\n5. Turn around and walk back.\n6. Keep your core tight and movements slow.", videoUrl: "https://www.youtube.com/watch?v=V3PvFn_XQQQ" },
    { name: "Tree Pose", description: "Yoga balance pose", category: "balance", muscleGroups: ["legs", "core"], difficulty: "intermediate", isLowImpact: true, isChairBased: false, instructions: "1. Stand on one leg with the other foot resting on your inner thigh or calf.\n2. Avoid placing your foot on your knee.\n3. Bring your hands together at chest height or overhead.\n4. Focus on a fixed point for balance.\n5. Hold for 20-30 seconds.\n6. Switch legs and repeat.", videoUrl: "https://www.youtube.com/watch?v=wdln9qWYloU" },
    
    // Strength - Advanced
    { name: "Archer Push-ups", description: "Advanced unilateral push-up for explosive upper body strength", category: "strength", muscleGroups: ["chest", "triceps", "shoulders"], difficulty: "advanced", isLowImpact: true, isChairBased: false, instructions: "1. Start in a wide push-up position with hands much wider than shoulder-width.\n2. Shift your weight to one arm as you lower your body.\n3. The opposite arm extends straight out to the side.\n4. Push back up through the loaded arm.\n5. Alternate sides with each rep.\n6. Keep your core tight and hips level throughout.", videoUrl: "https://www.youtube.com/watch?v=Ky10MlyHfhI" },
    { name: "Pistol Squats", description: "Single-leg squat requiring strength and balance mastery", category: "strength", muscleGroups: ["quadriceps", "glutes", "hamstrings", "core"], difficulty: "advanced", isLowImpact: true, isChairBased: false, instructions: "1. Stand on one leg with the other leg extended straight in front.\n2. Extend your arms forward for counterbalance.\n3. Slowly lower yourself on the standing leg into a deep squat.\n4. Keep the extended leg off the floor throughout.\n5. Drive through your heel to stand back up.\n6. Use a wall or pole for assistance if needed.", videoUrl: "https://www.youtube.com/watch?v=vq5-vdgJc0I" },
    { name: "Plank to Push-up", description: "Dynamic core and upper body exercise combining plank and push-up", category: "strength", muscleGroups: ["core", "shoulders", "triceps", "chest"], difficulty: "advanced", isLowImpact: true, isChairBased: false, instructions: "1. Start in a forearm plank position.\n2. Place one hand flat on the floor and push up.\n3. Follow with the other hand to reach a full push-up position.\n4. Lower back down to one forearm, then the other.\n5. Alternate which arm leads each rep.\n6. Keep your hips as stable as possible throughout.", videoUrl: "https://www.youtube.com/watch?v=AHuIn0MyOP0" },
    
    // Cardio - Advanced
    { name: "Burpees", description: "High-intensity full body cardio exercise", category: "cardio", muscleGroups: ["full_body", "core", "legs"], difficulty: "advanced", isLowImpact: false, isChairBased: false, instructions: "1. Stand with feet shoulder-width apart.\n2. Drop into a squat and place hands on the floor.\n3. Jump or step your feet back into a plank position.\n4. Perform a push-up (optional for added difficulty).\n5. Jump feet forward toward your hands.\n6. Explode upward into a jump with arms overhead.", videoUrl: "https://www.youtube.com/watch?v=dZgVxmf6jkA" },
    { name: "Squat Jumps", description: "Explosive plyometric lower body cardio", category: "cardio", muscleGroups: ["quadriceps", "glutes", "calves"], difficulty: "advanced", isLowImpact: false, isChairBased: false, instructions: "1. Stand with feet shoulder-width apart.\n2. Lower into a squat position with thighs parallel to the floor.\n3. Swing your arms and explode upward into a jump.\n4. Reach your arms overhead at the peak.\n5. Land softly with bent knees to absorb impact.\n6. Immediately lower into the next squat.", videoUrl: "https://www.youtube.com/watch?v=A-cFYGvaKcE" },
    
    // Mobility - Advanced
    { name: "Thread the Needle", description: "Deep thoracic spine rotation stretch", category: "mobility", muscleGroups: ["back", "shoulders", "core"], difficulty: "intermediate", isLowImpact: true, isChairBased: false, instructions: "1. Start on hands and knees in a tabletop position.\n2. Reach one arm underneath your body toward the opposite side.\n3. Let your shoulder and head lower toward the floor.\n4. Hold for a moment, feeling the stretch in your upper back.\n5. Return and reach that arm up toward the ceiling.\n6. Repeat 5-8 times per side.", videoUrl: "https://www.youtube.com/watch?v=RbS8EMpuUXU" },
    { name: "World's Greatest Stretch", description: "Multi-joint mobility flow hitting all major areas", category: "mobility", muscleGroups: ["hips", "hamstrings", "back", "shoulders"], difficulty: "advanced", isLowImpact: true, isChairBased: false, instructions: "1. Step forward into a deep lunge position.\n2. Place both hands on the floor inside your front foot.\n3. Rotate your torso and reach one arm toward the ceiling.\n4. Return your hand to the floor.\n5. Straighten your front leg for a hamstring stretch.\n6. Step forward and repeat on the other side.", videoUrl: "https://www.youtube.com/watch?v=u-hGjXkBc-Y" },
    
    // Flexibility - Advanced
    { name: "Pigeon Pose", description: "Deep hip opener targeting hip flexors and glutes", category: "flexibility", muscleGroups: ["hip_flexors", "glutes", "hips"], difficulty: "intermediate", isLowImpact: true, isChairBased: false, instructions: "1. Start in a tabletop or downward dog position.\n2. Bring one knee forward behind the same-side wrist.\n3. Angle your shin across the mat as comfortable.\n4. Extend the opposite leg straight behind you.\n5. Lower your torso over your front leg.\n6. Hold for 30-60 seconds, then switch sides.", videoUrl: "https://www.youtube.com/watch?v=FBY-8SF2gvY" },
    { name: "Standing Forward Fold", description: "Full posterior chain stretch with gravity assistance", category: "flexibility", muscleGroups: ["hamstrings", "back", "calves"], difficulty: "intermediate", isLowImpact: true, isChairBased: false, instructions: "1. Stand with feet hip-width apart.\n2. Hinge forward at the hips with a slight bend in the knees.\n3. Let your upper body hang toward the floor.\n4. Grab opposite elbows or let arms dangle.\n5. Relax your neck and let gravity deepen the stretch.\n6. Hold for 30-60 seconds, slowly roll up to standing.", videoUrl: "https://www.youtube.com/watch?v=g7Uhp5tphAs" },
    
    // Balance - Advanced
    { name: "Warrior III Pose", description: "Advanced single-leg balance requiring full body engagement", category: "balance", muscleGroups: ["legs", "core", "back", "glutes"], difficulty: "advanced", isLowImpact: true, isChairBased: false, instructions: "1. Stand on one leg with a slight bend in the knee.\n2. Hinge forward at the hips while extending the free leg behind you.\n3. Keep your body in a straight line from fingertips to toes.\n4. Extend your arms forward or alongside your body.\n5. Focus on a point on the floor for balance.\n6. Hold for 15-30 seconds, then switch sides.", videoUrl: "https://www.youtube.com/watch?v=j_VGcDBJpzk" },
    { name: "Single Leg Deadlift", description: "Balance and posterior chain exercise combining strength and stability", category: "balance", muscleGroups: ["hamstrings", "glutes", "core", "legs"], difficulty: "advanced", isLowImpact: true, isChairBased: false, instructions: "1. Stand on one leg with a slight bend in the knee.\n2. Hold a weight or keep hands free.\n3. Hinge forward at the hips, extending the free leg behind you.\n4. Lower your torso until it's nearly parallel to the floor.\n5. Keep your back flat and core engaged.\n6. Return to standing by squeezing your glutes. Repeat, then switch.", videoUrl: "https://www.youtube.com/watch?v=iDKmW_5mCbI" },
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
