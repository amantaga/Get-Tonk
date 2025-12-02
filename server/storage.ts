import {
  type User,
  type InsertUser,
  type Measurement,
  type InsertMeasurement,
  type Photo,
  type InsertPhoto,
  type Workout,
  type InsertWorkout,
  type Exercise,
  type InsertExercise,
  type WorkoutSession,
  type InsertWorkoutSession,
  type ExerciseLog,
  type InsertExerciseLog,
  type MealPlan,
  type InsertMealPlan,
  type Meal,
  type InsertMeal,
  type UserWorkoutPlan,
  type InsertUserWorkoutPlan,
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, user: Partial<InsertUser>): Promise<User | undefined>;

  // Measurements
  getMeasurements(userId: string): Promise<Measurement[]>;
  createMeasurement(measurement: InsertMeasurement): Promise<Measurement>;

  // Photos
  getPhotos(userId: string): Promise<Photo[]>;
  createPhoto(photo: InsertPhoto): Promise<Photo>;
  deletePhoto(id: string): Promise<void>;

  // Workouts
  getWorkouts(): Promise<Workout[]>;
  getWorkout(id: string): Promise<Workout | undefined>;
  createWorkout(workout: InsertWorkout): Promise<Workout>;

  // Exercises
  getExercises(workoutId: string): Promise<Exercise[]>;
  createExercise(exercise: InsertExercise): Promise<Exercise>;

  // Workout Sessions
  getSessions(userId?: string): Promise<WorkoutSession[]>;
  getSession(id: string): Promise<WorkoutSession | undefined>;
  getRecentSessions(userId: string, limit?: number): Promise<WorkoutSession[]>;
  createSession(session: InsertWorkoutSession): Promise<WorkoutSession>;
  updateSession(id: string, session: Partial<InsertWorkoutSession>): Promise<WorkoutSession | undefined>;

  // Exercise Logs
  getExerciseLogs(sessionId: string): Promise<ExerciseLog[]>;
  createExerciseLog(log: InsertExerciseLog): Promise<ExerciseLog>;
  updateExerciseLog(id: string, log: Partial<InsertExerciseLog>): Promise<ExerciseLog | undefined>;

  // Meal Plans
  getMealPlans(userId: string): Promise<MealPlan[]>;
  getMealPlan(id: string): Promise<MealPlan | undefined>;
  createMealPlan(mealPlan: InsertMealPlan): Promise<MealPlan>;
  updateMealPlan(id: string, mealPlan: Partial<InsertMealPlan>): Promise<MealPlan | undefined>;
  activateMealPlan(id: string): Promise<MealPlan | undefined>;
  deactivateMealPlan(id: string): Promise<MealPlan | undefined>;

  // Meals
  getMeals(mealPlanId: string): Promise<Meal[]>;
  createMeal(meal: InsertMeal): Promise<Meal>;

  // User Workout Plans
  getUserWorkoutPlans(userId: string): Promise<UserWorkoutPlan[]>;
  createUserWorkoutPlan(plan: InsertUserWorkoutPlan): Promise<UserWorkoutPlan>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private measurements: Map<string, Measurement>;
  private photos: Map<string, Photo>;
  private workouts: Map<string, Workout>;
  private exercises: Map<string, Exercise>;
  private sessions: Map<string, WorkoutSession>;
  private exerciseLogs: Map<string, ExerciseLog>;
  private mealPlans: Map<string, MealPlan>;
  private meals: Map<string, Meal>;
  private userWorkoutPlans: Map<string, UserWorkoutPlan>;

  constructor() {
    this.users = new Map();
    this.measurements = new Map();
    this.photos = new Map();
    this.workouts = new Map();
    this.exercises = new Map();
    this.sessions = new Map();
    this.exerciseLogs = new Map();
    this.mealPlans = new Map();
    this.meals = new Map();
    this.userWorkoutPlans = new Map();

    this.seedData();
  }

  private seedData() {
    // Seed default user
    const defaultUser: User = {
      id: "default-user",
      username: "fituser",
      name: "Alex Johnson",
      email: "alex@fittrack.com",
      avatar: null,
      bio: "Fitness enthusiast on a journey to get stronger",
      goal: "Build muscle and increase strength",
      currentWeight: 175,
      targetWeight: 165,
      height: 70,
      age: 28,
      streak: 7,
    };
    this.users.set(defaultUser.id, defaultUser);

    // Seed workouts
    const workoutData: InsertWorkout[] = [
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

    workoutData.forEach((w) => {
      const id = randomUUID();
      this.workouts.set(id, { ...w, id, imageUrl: null });
    });

    // Seed exercises for each workout
    const workoutIds = Array.from(this.workouts.keys());

    // Full Body Strength exercises
    const fullBodyExercises: Omit<InsertExercise, "workoutId">[] = [
      { name: "Barbell Squat", sets: 4, reps: "8-10", restSeconds: 90, equipment: "Barbell", orderIndex: 1, notes: "Keep core tight, go below parallel" },
      { name: "Bench Press", sets: 4, reps: "8-10", restSeconds: 90, equipment: "Barbell", orderIndex: 2, notes: "Control the descent" },
      { name: "Bent Over Row", sets: 4, reps: "8-10", restSeconds: 90, equipment: "Barbell", orderIndex: 3, notes: "Keep back straight" },
      { name: "Overhead Press", sets: 3, reps: "10-12", restSeconds: 60, equipment: "Dumbbells", orderIndex: 4, notes: null },
      { name: "Romanian Deadlift", sets: 3, reps: "10-12", restSeconds: 60, equipment: "Barbell", orderIndex: 5, notes: "Feel the stretch in hamstrings" },
    ];

    fullBodyExercises.forEach((ex) => {
      const id = randomUUID();
      this.exercises.set(id, { ...ex, id, workoutId: workoutIds[0] });
    });

    // Upper Body Push exercises
    const upperPushExercises: Omit<InsertExercise, "workoutId">[] = [
      { name: "Incline Dumbbell Press", sets: 4, reps: "8-10", restSeconds: 90, equipment: "Dumbbells", orderIndex: 1, notes: "30 degree incline" },
      { name: "Flat Bench Press", sets: 4, reps: "8-10", restSeconds: 90, equipment: "Barbell", orderIndex: 2, notes: null },
      { name: "Seated Shoulder Press", sets: 3, reps: "10-12", restSeconds: 60, equipment: "Dumbbells", orderIndex: 3, notes: null },
      { name: "Cable Fly", sets: 3, reps: "12-15", restSeconds: 45, equipment: "Cable Machine", orderIndex: 4, notes: "Squeeze at the top" },
      { name: "Tricep Pushdown", sets: 3, reps: "12-15", restSeconds: 45, equipment: "Cable Machine", orderIndex: 5, notes: null },
    ];

    upperPushExercises.forEach((ex) => {
      const id = randomUUID();
      this.exercises.set(id, { ...ex, id, workoutId: workoutIds[1] });
    });

    // Lower Body Power exercises
    const lowerBodyExercises: Omit<InsertExercise, "workoutId">[] = [
      { name: "Back Squat", sets: 5, reps: "5", restSeconds: 120, equipment: "Barbell", orderIndex: 1, notes: "Heavy weight, low reps" },
      { name: "Conventional Deadlift", sets: 4, reps: "5", restSeconds: 120, equipment: "Barbell", orderIndex: 2, notes: "Reset each rep" },
      { name: "Leg Press", sets: 4, reps: "10-12", restSeconds: 90, equipment: "Leg Press", orderIndex: 3, notes: null },
      { name: "Walking Lunges", sets: 3, reps: "12 each leg", restSeconds: 60, equipment: "Dumbbells", orderIndex: 4, notes: null },
      { name: "Leg Curl", sets: 3, reps: "12-15", restSeconds: 45, equipment: "Machine", orderIndex: 5, notes: null },
    ];

    lowerBodyExercises.forEach((ex) => {
      const id = randomUUID();
      this.exercises.set(id, { ...ex, id, workoutId: workoutIds[2] });
    });

    // Seed meal plans
    const mealPlanData: InsertMealPlan[] = [
      {
        userId: "default-user",
        name: "High Protein Bulk",
        description: "Designed for muscle building with high protein and moderate carbs",
        calories: 2800,
        protein: 180,
        carbs: 300,
        fat: 80,
        active: true,
      },
      {
        userId: "default-user",
        name: "Lean Cut",
        description: "Calorie deficit with maintained protein for fat loss",
        calories: 2000,
        protein: 160,
        carbs: 150,
        fat: 65,
        active: false,
      },
      {
        userId: "default-user",
        name: "Maintenance",
        description: "Balanced macros for maintaining current physique",
        calories: 2400,
        protein: 140,
        carbs: 250,
        fat: 70,
        active: false,
      },
    ];

    mealPlanData.forEach((mp) => {
      const id = randomUUID();
      this.mealPlans.set(id, { ...mp, id });
    });

    // Seed some measurements
    const measurementData: InsertMeasurement[] = [
      { userId: "default-user", date: "2024-11-01", weight: 178, chest: 42, waist: 34, hips: 40, biceps: 15, thighs: 24, bodyFat: 18 },
      { userId: "default-user", date: "2024-11-15", weight: 176, chest: 42.5, waist: 33.5, hips: 40, biceps: 15.5, thighs: 24.5, bodyFat: 17 },
      { userId: "default-user", date: "2024-12-01", weight: 175, chest: 43, waist: 33, hips: 40, biceps: 16, thighs: 25, bodyFat: 16 },
    ];

    measurementData.forEach((m) => {
      const id = randomUUID();
      this.measurements.set(id, { ...m, id });
    });
  }

  // Users
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find((user) => user.username === username);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: string, updates: Partial<InsertUser>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    const updated = { ...user, ...updates };
    this.users.set(id, updated);
    return updated;
  }

  // Measurements
  async getMeasurements(userId: string): Promise<Measurement[]> {
    return Array.from(this.measurements.values())
      .filter((m) => m.userId === userId)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }

  async createMeasurement(measurement: InsertMeasurement): Promise<Measurement> {
    const id = randomUUID();
    const newMeasurement: Measurement = { ...measurement, id };
    this.measurements.set(id, newMeasurement);
    return newMeasurement;
  }

  // Photos
  async getPhotos(userId: string): Promise<Photo[]> {
    return Array.from(this.photos.values())
      .filter((p) => p.userId === userId)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }

  async createPhoto(photo: InsertPhoto): Promise<Photo> {
    const id = randomUUID();
    const newPhoto: Photo = { ...photo, id };
    this.photos.set(id, newPhoto);
    return newPhoto;
  }

  async deletePhoto(id: string): Promise<void> {
    this.photos.delete(id);
  }

  // Workouts
  async getWorkouts(): Promise<Workout[]> {
    return Array.from(this.workouts.values());
  }

  async getWorkout(id: string): Promise<Workout | undefined> {
    return this.workouts.get(id);
  }

  async createWorkout(workout: InsertWorkout): Promise<Workout> {
    const id = randomUUID();
    const newWorkout: Workout = { ...workout, id, imageUrl: workout.imageUrl || null };
    this.workouts.set(id, newWorkout);
    return newWorkout;
  }

  // Exercises
  async getExercises(workoutId: string): Promise<Exercise[]> {
    return Array.from(this.exercises.values())
      .filter((e) => e.workoutId === workoutId)
      .sort((a, b) => a.orderIndex - b.orderIndex);
  }

  async createExercise(exercise: InsertExercise): Promise<Exercise> {
    const id = randomUUID();
    const newExercise: Exercise = { ...exercise, id };
    this.exercises.set(id, newExercise);
    return newExercise;
  }

  // Workout Sessions
  async getSessions(userId?: string): Promise<WorkoutSession[]> {
    let sessions = Array.from(this.sessions.values());
    if (userId) {
      sessions = sessions.filter((s) => s.userId === userId);
    }
    return sessions.sort((a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime());
  }

  async getSession(id: string): Promise<WorkoutSession | undefined> {
    return this.sessions.get(id);
  }

  async getRecentSessions(userId: string, limit: number = 10): Promise<WorkoutSession[]> {
    return Array.from(this.sessions.values())
      .filter((s) => s.userId === userId)
      .sort((a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime())
      .slice(0, limit);
  }

  async createSession(session: InsertWorkoutSession): Promise<WorkoutSession> {
    const id = randomUUID();
    const newSession: WorkoutSession = { ...session, id, completedAt: session.completedAt || null, notes: session.notes || null };
    this.sessions.set(id, newSession);
    return newSession;
  }

  async updateSession(id: string, updates: Partial<InsertWorkoutSession>): Promise<WorkoutSession | undefined> {
    const session = this.sessions.get(id);
    if (!session) return undefined;
    const updated = { ...session, ...updates };
    this.sessions.set(id, updated);
    return updated;
  }

  // Exercise Logs
  async getExerciseLogs(sessionId: string): Promise<ExerciseLog[]> {
    return Array.from(this.exerciseLogs.values())
      .filter((l) => l.sessionId === sessionId)
      .sort((a, b) => a.setNumber - b.setNumber);
  }

  async createExerciseLog(log: InsertExerciseLog): Promise<ExerciseLog> {
    const id = randomUUID();
    const newLog: ExerciseLog = { ...log, id, weight: log.weight || null, reps: log.reps || null, completed: log.completed ?? false };
    this.exerciseLogs.set(id, newLog);
    return newLog;
  }

  async updateExerciseLog(id: string, updates: Partial<InsertExerciseLog>): Promise<ExerciseLog | undefined> {
    const log = this.exerciseLogs.get(id);
    if (!log) return undefined;
    const updated = { ...log, ...updates };
    this.exerciseLogs.set(id, updated);
    return updated;
  }

  // Meal Plans
  async getMealPlans(userId: string): Promise<MealPlan[]> {
    return Array.from(this.mealPlans.values()).filter((mp) => mp.userId === userId);
  }

  async getMealPlan(id: string): Promise<MealPlan | undefined> {
    return this.mealPlans.get(id);
  }

  async createMealPlan(mealPlan: InsertMealPlan): Promise<MealPlan> {
    const id = randomUUID();
    const newMealPlan: MealPlan = { ...mealPlan, id, active: mealPlan.active ?? false };
    this.mealPlans.set(id, newMealPlan);
    return newMealPlan;
  }

  async updateMealPlan(id: string, updates: Partial<InsertMealPlan>): Promise<MealPlan | undefined> {
    const mealPlan = this.mealPlans.get(id);
    if (!mealPlan) return undefined;
    const updated = { ...mealPlan, ...updates };
    this.mealPlans.set(id, updated);
    return updated;
  }

  async activateMealPlan(id: string): Promise<MealPlan | undefined> {
    const mealPlan = this.mealPlans.get(id);
    if (!mealPlan) return undefined;

    // Deactivate all other meal plans for this user
    Array.from(this.mealPlans.values())
      .filter((mp) => mp.userId === mealPlan.userId && mp.active)
      .forEach((mp) => {
        this.mealPlans.set(mp.id, { ...mp, active: false });
      });

    // Activate this meal plan
    const updated = { ...mealPlan, active: true };
    this.mealPlans.set(id, updated);
    return updated;
  }

  async deactivateMealPlan(id: string): Promise<MealPlan | undefined> {
    const mealPlan = this.mealPlans.get(id);
    if (!mealPlan) return undefined;
    const updated = { ...mealPlan, active: false };
    this.mealPlans.set(id, updated);
    return updated;
  }

  // Meals
  async getMeals(mealPlanId: string): Promise<Meal[]> {
    return Array.from(this.meals.values()).filter((m) => m.mealPlanId === mealPlanId);
  }

  async createMeal(meal: InsertMeal): Promise<Meal> {
    const id = randomUUID();
    const newMeal: Meal = { ...meal, id };
    this.meals.set(id, newMeal);
    return newMeal;
  }

  // User Workout Plans
  async getUserWorkoutPlans(userId: string): Promise<UserWorkoutPlan[]> {
    return Array.from(this.userWorkoutPlans.values()).filter((p) => p.userId === userId);
  }

  async createUserWorkoutPlan(plan: InsertUserWorkoutPlan): Promise<UserWorkoutPlan> {
    const id = randomUUID();
    const newPlan: UserWorkoutPlan = { ...plan, id, active: plan.active ?? true };
    this.userWorkoutPlans.set(id, newPlan);
    return newPlan;
  }
}

export const storage = new MemStorage();
