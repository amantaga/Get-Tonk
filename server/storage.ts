import {
  users,
  measurements,
  photos,
  workouts,
  exercises,
  workoutSessions,
  exerciseLogs,
  mealPlans,
  meals,
  userWorkoutPlans,
  type User,
  type InsertUser,
  type UpsertUser,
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
import { db } from "./db";
import { eq, desc, and, ne } from "drizzle-orm";

export interface IStorage {
  // Users (mandatory for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  updateUser(id: string, user: Partial<InsertUser>): Promise<User | undefined>;
  getAllUsers(): Promise<User[]>;
  setUserRole(id: string, role: string): Promise<User | undefined>;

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
  updateWorkout(id: string, workout: Partial<InsertWorkout>): Promise<Workout | undefined>;
  deleteWorkout(id: string): Promise<void>;

  // Exercises
  getExercises(workoutId: string): Promise<Exercise[]>;
  createExercise(exercise: InsertExercise): Promise<Exercise>;
  updateExercise(id: string, exercise: Partial<InsertExercise>): Promise<Exercise | undefined>;
  deleteExercise(id: string): Promise<void>;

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
  getAllUserWorkoutPlans(): Promise<UserWorkoutPlan[]>;
  getWorkoutAssignments(workoutId: string): Promise<UserWorkoutPlan[]>;
  createUserWorkoutPlan(plan: InsertUserWorkoutPlan): Promise<UserWorkoutPlan>;
  deleteUserWorkoutPlan(id: string): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // Users (mandatory for Replit Auth)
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

  async updateUser(id: string, updates: Partial<InsertUser>): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users).orderBy(desc(users.createdAt));
  }

  async setUserRole(id: string, role: string): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set({ role, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  // Measurements
  async getMeasurements(userId: string): Promise<Measurement[]> {
    return await db
      .select()
      .from(measurements)
      .where(eq(measurements.userId, userId))
      .orderBy(desc(measurements.date));
  }

  async createMeasurement(measurement: InsertMeasurement): Promise<Measurement> {
    const [newMeasurement] = await db
      .insert(measurements)
      .values(measurement)
      .returning();
    return newMeasurement;
  }

  // Photos
  async getPhotos(userId: string): Promise<Photo[]> {
    return await db
      .select()
      .from(photos)
      .where(eq(photos.userId, userId))
      .orderBy(desc(photos.date));
  }

  async createPhoto(photo: InsertPhoto): Promise<Photo> {
    const [newPhoto] = await db.insert(photos).values(photo).returning();
    return newPhoto;
  }

  async deletePhoto(id: string): Promise<void> {
    await db.delete(photos).where(eq(photos.id, id));
  }

  // Workouts
  async getWorkouts(): Promise<Workout[]> {
    return await db.select().from(workouts);
  }

  async getWorkout(id: string): Promise<Workout | undefined> {
    const [workout] = await db.select().from(workouts).where(eq(workouts.id, id));
    return workout;
  }

  async createWorkout(workout: InsertWorkout): Promise<Workout> {
    const [newWorkout] = await db.insert(workouts).values(workout).returning();
    return newWorkout;
  }

  async updateWorkout(id: string, updates: Partial<InsertWorkout>): Promise<Workout | undefined> {
    const [workout] = await db
      .update(workouts)
      .set(updates)
      .where(eq(workouts.id, id))
      .returning();
    return workout;
  }

  async deleteWorkout(id: string): Promise<void> {
    await db.delete(exercises).where(eq(exercises.workoutId, id));
    await db.delete(userWorkoutPlans).where(eq(userWorkoutPlans.workoutId, id));
    await db.delete(workouts).where(eq(workouts.id, id));
  }

  // Exercises
  async getExercises(workoutId: string): Promise<Exercise[]> {
    return await db
      .select()
      .from(exercises)
      .where(eq(exercises.workoutId, workoutId))
      .orderBy(exercises.orderIndex);
  }

  async createExercise(exercise: InsertExercise): Promise<Exercise> {
    const [newExercise] = await db.insert(exercises).values(exercise).returning();
    return newExercise;
  }

  async updateExercise(id: string, updates: Partial<InsertExercise>): Promise<Exercise | undefined> {
    const [exercise] = await db
      .update(exercises)
      .set(updates)
      .where(eq(exercises.id, id))
      .returning();
    return exercise;
  }

  async deleteExercise(id: string): Promise<void> {
    await db.delete(exercises).where(eq(exercises.id, id));
  }

  // Workout Sessions
  async getSessions(userId?: string): Promise<WorkoutSession[]> {
    if (userId) {
      return await db
        .select()
        .from(workoutSessions)
        .where(eq(workoutSessions.userId, userId))
        .orderBy(desc(workoutSessions.startedAt));
    }
    return await db.select().from(workoutSessions).orderBy(desc(workoutSessions.startedAt));
  }

  async getSession(id: string): Promise<WorkoutSession | undefined> {
    const [session] = await db.select().from(workoutSessions).where(eq(workoutSessions.id, id));
    return session;
  }

  async getRecentSessions(userId: string, limit: number = 10): Promise<WorkoutSession[]> {
    return await db
      .select()
      .from(workoutSessions)
      .where(eq(workoutSessions.userId, userId))
      .orderBy(desc(workoutSessions.startedAt))
      .limit(limit);
  }

  async createSession(session: InsertWorkoutSession): Promise<WorkoutSession> {
    const [newSession] = await db.insert(workoutSessions).values(session).returning();
    return newSession;
  }

  async updateSession(id: string, updates: Partial<InsertWorkoutSession>): Promise<WorkoutSession | undefined> {
    const [session] = await db
      .update(workoutSessions)
      .set(updates)
      .where(eq(workoutSessions.id, id))
      .returning();
    return session;
  }

  // Exercise Logs
  async getExerciseLogs(sessionId: string): Promise<ExerciseLog[]> {
    return await db
      .select()
      .from(exerciseLogs)
      .where(eq(exerciseLogs.sessionId, sessionId))
      .orderBy(exerciseLogs.setNumber);
  }

  async createExerciseLog(log: InsertExerciseLog): Promise<ExerciseLog> {
    const [newLog] = await db.insert(exerciseLogs).values(log).returning();
    return newLog;
  }

  async updateExerciseLog(id: string, updates: Partial<InsertExerciseLog>): Promise<ExerciseLog | undefined> {
    const [log] = await db
      .update(exerciseLogs)
      .set(updates)
      .where(eq(exerciseLogs.id, id))
      .returning();
    return log;
  }

  // Meal Plans
  async getMealPlans(userId: string): Promise<MealPlan[]> {
    return await db.select().from(mealPlans).where(eq(mealPlans.userId, userId));
  }

  async getMealPlan(id: string): Promise<MealPlan | undefined> {
    const [mealPlan] = await db.select().from(mealPlans).where(eq(mealPlans.id, id));
    return mealPlan;
  }

  async createMealPlan(mealPlan: InsertMealPlan): Promise<MealPlan> {
    const [newMealPlan] = await db.insert(mealPlans).values(mealPlan).returning();
    return newMealPlan;
  }

  async updateMealPlan(id: string, updates: Partial<InsertMealPlan>): Promise<MealPlan | undefined> {
    const [mealPlan] = await db
      .update(mealPlans)
      .set(updates)
      .where(eq(mealPlans.id, id))
      .returning();
    return mealPlan;
  }

  async activateMealPlan(id: string): Promise<MealPlan | undefined> {
    const mealPlan = await this.getMealPlan(id);
    if (!mealPlan) return undefined;

    // Deactivate all other meal plans for this user
    await db
      .update(mealPlans)
      .set({ active: false })
      .where(and(eq(mealPlans.userId, mealPlan.userId), ne(mealPlans.id, id)));

    // Activate this meal plan
    const [updated] = await db
      .update(mealPlans)
      .set({ active: true })
      .where(eq(mealPlans.id, id))
      .returning();
    return updated;
  }

  async deactivateMealPlan(id: string): Promise<MealPlan | undefined> {
    const [mealPlan] = await db
      .update(mealPlans)
      .set({ active: false })
      .where(eq(mealPlans.id, id))
      .returning();
    return mealPlan;
  }

  // Meals
  async getMeals(mealPlanId: string): Promise<Meal[]> {
    return await db.select().from(meals).where(eq(meals.mealPlanId, mealPlanId));
  }

  async createMeal(meal: InsertMeal): Promise<Meal> {
    const [newMeal] = await db.insert(meals).values(meal).returning();
    return newMeal;
  }

  // User Workout Plans
  async getUserWorkoutPlans(userId: string): Promise<UserWorkoutPlan[]> {
    return await db.select().from(userWorkoutPlans).where(eq(userWorkoutPlans.userId, userId));
  }

  async getAllUserWorkoutPlans(): Promise<UserWorkoutPlan[]> {
    return await db.select().from(userWorkoutPlans);
  }

  async getWorkoutAssignments(workoutId: string): Promise<UserWorkoutPlan[]> {
    return await db.select().from(userWorkoutPlans).where(eq(userWorkoutPlans.workoutId, workoutId));
  }

  async createUserWorkoutPlan(plan: InsertUserWorkoutPlan): Promise<UserWorkoutPlan> {
    const [newPlan] = await db.insert(userWorkoutPlans).values(plan).returning();
    return newPlan;
  }

  async deleteUserWorkoutPlan(id: string): Promise<void> {
    await db.delete(userWorkoutPlans).where(eq(userWorkoutPlans.id, id));
  }
}

export const storage = new DatabaseStorage();
