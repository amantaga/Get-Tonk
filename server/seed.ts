import { db } from "./db";
import { workouts, exercises } from "@shared/schema";
import { eq } from "drizzle-orm";

async function seedWorkouts() {
  console.log("Checking if workouts need to be seeded...");
  
  const existingWorkouts = await db.select().from(workouts);
  if (existingWorkouts.length > 0) {
    console.log("Workouts already seeded, skipping...");
    return;
  }

  console.log("Seeding workouts...");

  const workoutData = [
    {
      name: "Full Body Strength",
      description: "A comprehensive full-body workout targeting all major muscle groups for balanced strength development.",
      category: "Strength",
      difficulty: "Intermediate",
      duration: 45,
      equipment: ["Barbell", "Dumbbells", "Bench"],
    },
    {
      name: "Upper Body Push",
      description: "Focus on chest, shoulders, and triceps with compound and isolation movements.",
      category: "Strength",
      difficulty: "Intermediate",
      duration: 40,
      equipment: ["Barbell", "Dumbbells", "Cable Machine"],
    },
    {
      name: "Lower Body Power",
      description: "Build powerful legs with squats, deadlifts, and accessory movements.",
      category: "Strength",
      difficulty: "Advanced",
      duration: 50,
      equipment: ["Barbell", "Leg Press", "Dumbbells"],
    },
    {
      name: "HIIT Cardio Blast",
      description: "High-intensity interval training to burn fat and improve cardiovascular fitness.",
      category: "HIIT",
      difficulty: "Intermediate",
      duration: 25,
      equipment: ["Kettlebell", "Jump Rope"],
    },
    {
      name: "Core & Stability",
      description: "Strengthen your core and improve stability with targeted exercises.",
      category: "Strength",
      difficulty: "Beginner",
      duration: 20,
      equipment: ["Mat", "Stability Ball"],
    },
    {
      name: "Beginner Full Body",
      description: "Perfect for those just starting their fitness journey with basic compound movements.",
      category: "Strength",
      difficulty: "Beginner",
      duration: 30,
      equipment: ["Dumbbells"],
    },
  ];

  const insertedWorkouts = await db.insert(workouts).values(workoutData).returning();
  console.log(`Inserted ${insertedWorkouts.length} workouts`);

  // Seed exercises for Full Body Strength (first workout)
  const fullBodyWorkout = insertedWorkouts[0];
  const fullBodyExercises = [
    { workoutId: fullBodyWorkout.id, name: "Barbell Squat", sets: 4, reps: "8-10", restSeconds: 90, equipment: "Barbell", orderIndex: 1, notes: "Keep core tight, go below parallel" },
    { workoutId: fullBodyWorkout.id, name: "Bench Press", sets: 4, reps: "8-10", restSeconds: 90, equipment: "Barbell", orderIndex: 2, notes: "Control the descent" },
    { workoutId: fullBodyWorkout.id, name: "Bent Over Row", sets: 4, reps: "8-10", restSeconds: 90, equipment: "Barbell", orderIndex: 3, notes: "Keep back straight" },
    { workoutId: fullBodyWorkout.id, name: "Overhead Press", sets: 3, reps: "10-12", restSeconds: 60, equipment: "Dumbbells", orderIndex: 4, notes: null },
    { workoutId: fullBodyWorkout.id, name: "Romanian Deadlift", sets: 3, reps: "10-12", restSeconds: 60, equipment: "Barbell", orderIndex: 5, notes: "Feel the stretch in hamstrings" },
  ];
  await db.insert(exercises).values(fullBodyExercises);

  // Seed exercises for Upper Body Push (second workout)
  const upperPushWorkout = insertedWorkouts[1];
  const upperPushExercises = [
    { workoutId: upperPushWorkout.id, name: "Incline Dumbbell Press", sets: 4, reps: "8-10", restSeconds: 90, equipment: "Dumbbells", orderIndex: 1, notes: "30 degree incline" },
    { workoutId: upperPushWorkout.id, name: "Flat Bench Press", sets: 4, reps: "8-10", restSeconds: 90, equipment: "Barbell", orderIndex: 2, notes: null },
    { workoutId: upperPushWorkout.id, name: "Seated Shoulder Press", sets: 3, reps: "10-12", restSeconds: 60, equipment: "Dumbbells", orderIndex: 3, notes: null },
    { workoutId: upperPushWorkout.id, name: "Cable Fly", sets: 3, reps: "12-15", restSeconds: 45, equipment: "Cable Machine", orderIndex: 4, notes: "Squeeze at the top" },
    { workoutId: upperPushWorkout.id, name: "Tricep Pushdown", sets: 3, reps: "12-15", restSeconds: 45, equipment: "Cable Machine", orderIndex: 5, notes: null },
  ];
  await db.insert(exercises).values(upperPushExercises);

  // Seed exercises for Lower Body Power (third workout)
  const lowerBodyWorkout = insertedWorkouts[2];
  const lowerBodyExercises = [
    { workoutId: lowerBodyWorkout.id, name: "Back Squat", sets: 5, reps: "5", restSeconds: 120, equipment: "Barbell", orderIndex: 1, notes: "Heavy weight, low reps" },
    { workoutId: lowerBodyWorkout.id, name: "Conventional Deadlift", sets: 4, reps: "5", restSeconds: 120, equipment: "Barbell", orderIndex: 2, notes: "Reset each rep" },
    { workoutId: lowerBodyWorkout.id, name: "Leg Press", sets: 4, reps: "10-12", restSeconds: 90, equipment: "Leg Press", orderIndex: 3, notes: null },
    { workoutId: lowerBodyWorkout.id, name: "Walking Lunges", sets: 3, reps: "12 each leg", restSeconds: 60, equipment: "Dumbbells", orderIndex: 4, notes: null },
    { workoutId: lowerBodyWorkout.id, name: "Leg Curl", sets: 3, reps: "12-15", restSeconds: 45, equipment: "Machine", orderIndex: 5, notes: null },
  ];
  await db.insert(exercises).values(lowerBodyExercises);

  console.log("Seeding complete!");
}

export { seedWorkouts };
