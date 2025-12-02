import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // User routes
  app.get("/api/user", async (req, res) => {
    const user = await storage.getUser("default-user");
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    res.json(user);
  });

  app.patch("/api/user", async (req, res) => {
    const updated = await storage.updateUser("default-user", req.body);
    if (!updated) {
      return res.status(404).json({ error: "User not found" });
    }
    res.json(updated);
  });

  // Measurements routes
  app.get("/api/measurements", async (req, res) => {
    const measurements = await storage.getMeasurements("default-user");
    res.json(measurements);
  });

  app.post("/api/measurements", async (req, res) => {
    const measurement = await storage.createMeasurement({
      ...req.body,
      userId: "default-user",
    });
    res.status(201).json(measurement);
  });

  // Photos routes
  app.get("/api/photos", async (req, res) => {
    const photos = await storage.getPhotos("default-user");
    res.json(photos);
  });

  app.post("/api/photos", async (req, res) => {
    const photo = await storage.createPhoto({
      ...req.body,
      userId: "default-user",
    });
    res.status(201).json(photo);
  });

  app.delete("/api/photos/:id", async (req, res) => {
    await storage.deletePhoto(req.params.id);
    res.status(204).send();
  });

  // Workouts routes
  app.get("/api/workouts", async (req, res) => {
    const workouts = await storage.getWorkouts();
    res.json(workouts);
  });

  app.get("/api/workouts/:id", async (req, res) => {
    const workout = await storage.getWorkout(req.params.id);
    if (!workout) {
      return res.status(404).json({ error: "Workout not found" });
    }
    res.json(workout);
  });

  app.post("/api/workouts", async (req, res) => {
    const workout = await storage.createWorkout(req.body);
    res.status(201).json(workout);
  });

  // Exercises routes
  app.get("/api/workouts/:id/exercises", async (req, res) => {
    const exercises = await storage.getExercises(req.params.id);
    res.json(exercises);
  });

  app.post("/api/exercises", async (req, res) => {
    const exercise = await storage.createExercise(req.body);
    res.status(201).json(exercise);
  });

  // Workout Sessions routes
  app.get("/api/sessions", async (req, res) => {
    const sessions = await storage.getSessions("default-user");
    res.json(sessions);
  });

  app.get("/api/sessions/recent", async (req, res) => {
    const sessions = await storage.getRecentSessions("default-user", 10);
    res.json(sessions);
  });

  app.get("/api/sessions/:id", async (req, res) => {
    const session = await storage.getSession(req.params.id);
    if (!session) {
      return res.status(404).json({ error: "Session not found" });
    }
    res.json(session);
  });

  app.post("/api/sessions", async (req, res) => {
    const session = await storage.createSession({
      ...req.body,
      userId: "default-user",
    });
    res.status(201).json(session);
  });

  app.patch("/api/sessions/:id", async (req, res) => {
    const updated = await storage.updateSession(req.params.id, req.body);
    if (!updated) {
      return res.status(404).json({ error: "Session not found" });
    }
    res.json(updated);
  });

  // Exercise Logs routes
  app.get("/api/sessions/:id/logs", async (req, res) => {
    const logs = await storage.getExerciseLogs(req.params.id);
    res.json(logs);
  });

  app.post("/api/exercise-logs", async (req, res) => {
    const log = await storage.createExerciseLog(req.body);
    res.status(201).json(log);
  });

  app.patch("/api/exercise-logs/:id", async (req, res) => {
    const updated = await storage.updateExerciseLog(req.params.id, req.body);
    if (!updated) {
      return res.status(404).json({ error: "Exercise log not found" });
    }
    res.json(updated);
  });

  // Meal Plans routes
  app.get("/api/meal-plans", async (req, res) => {
    const mealPlans = await storage.getMealPlans("default-user");
    res.json(mealPlans);
  });

  app.get("/api/meal-plans/:id", async (req, res) => {
    const mealPlan = await storage.getMealPlan(req.params.id);
    if (!mealPlan) {
      return res.status(404).json({ error: "Meal plan not found" });
    }
    res.json(mealPlan);
  });

  app.post("/api/meal-plans", async (req, res) => {
    const mealPlan = await storage.createMealPlan({
      ...req.body,
      userId: "default-user",
    });
    res.status(201).json(mealPlan);
  });

  app.patch("/api/meal-plans/:id", async (req, res) => {
    const updated = await storage.updateMealPlan(req.params.id, req.body);
    if (!updated) {
      return res.status(404).json({ error: "Meal plan not found" });
    }
    res.json(updated);
  });

  app.patch("/api/meal-plans/:id/activate", async (req, res) => {
    const updated = await storage.activateMealPlan(req.params.id);
    if (!updated) {
      return res.status(404).json({ error: "Meal plan not found" });
    }
    res.json(updated);
  });

  app.patch("/api/meal-plans/:id/deactivate", async (req, res) => {
    const updated = await storage.deactivateMealPlan(req.params.id);
    if (!updated) {
      return res.status(404).json({ error: "Meal plan not found" });
    }
    res.json(updated);
  });

  // Meals routes
  app.get("/api/meal-plans/:id/meals", async (req, res) => {
    const meals = await storage.getMeals(req.params.id);
    res.json(meals);
  });

  app.post("/api/meals", async (req, res) => {
    const meal = await storage.createMeal(req.body);
    res.status(201).json(meal);
  });

  // User Workout Plans routes
  app.get("/api/user-workout-plans", async (req, res) => {
    const plans = await storage.getUserWorkoutPlans("default-user");
    res.json(plans);
  });

  app.post("/api/user-workout-plans", async (req, res) => {
    const plan = await storage.createUserWorkoutPlan({
      ...req.body,
      userId: "default-user",
    });
    res.status(201).json(plan);
  });

  return httpServer;
}
