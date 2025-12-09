import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated, isAdmin } from "./replitAuth";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Set up Replit Auth
  await setupAuth(app);

  // Auth routes
  app.get("/api/auth/user", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // User routes
  app.get("/api/user", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  app.patch("/api/user", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const updated = await storage.updateUser(userId, req.body);
      if (!updated) {
        return res.status(404).json({ error: "User not found" });
      }
      res.json(updated);
    } catch (error) {
      console.error("Error updating user:", error);
      res.status(500).json({ message: "Failed to update user" });
    }
  });

  // Admin routes
  app.get("/api/admin/users", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const users = await storage.getAllUsers();
      res.json(users);
    } catch (error) {
      console.error("Error fetching users:", error);
      res.status(500).json({ message: "Failed to fetch users" });
    }
  });

  app.get("/api/admin/users/:id", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const user = await storage.getUser(req.params.id);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  app.get("/api/admin/users/:id/sessions", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const sessions = await storage.getSessions(req.params.id);
      res.json(sessions);
    } catch (error) {
      console.error("Error fetching user sessions:", error);
      res.status(500).json({ message: "Failed to fetch user sessions" });
    }
  });

  app.patch("/api/admin/users/:id/role", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const { role } = req.body;
      if (!role || !["admin", "user"].includes(role)) {
        return res.status(400).json({ error: "Invalid role. Must be 'admin' or 'user'" });
      }
      const updated = await storage.setUserRole(req.params.id, role);
      if (!updated) {
        return res.status(404).json({ error: "User not found" });
      }
      res.json(updated);
    } catch (error) {
      console.error("Error updating user role:", error);
      res.status(500).json({ message: "Failed to update user role" });
    }
  });

  // Measurements routes
  app.get("/api/measurements", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const measurements = await storage.getMeasurements(userId);
      res.json(measurements);
    } catch (error) {
      console.error("Error fetching measurements:", error);
      res.status(500).json({ message: "Failed to fetch measurements" });
    }
  });

  app.post("/api/measurements", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const measurement = await storage.createMeasurement({
        ...req.body,
        userId,
      });
      res.status(201).json(measurement);
    } catch (error) {
      console.error("Error creating measurement:", error);
      res.status(500).json({ message: "Failed to create measurement" });
    }
  });

  // Photos routes
  app.get("/api/photos", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const photos = await storage.getPhotos(userId);
      res.json(photos);
    } catch (error) {
      console.error("Error fetching photos:", error);
      res.status(500).json({ message: "Failed to fetch photos" });
    }
  });

  app.post("/api/photos", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const photo = await storage.createPhoto({
        ...req.body,
        userId,
      });
      res.status(201).json(photo);
    } catch (error) {
      console.error("Error creating photo:", error);
      res.status(500).json({ message: "Failed to create photo" });
    }
  });

  app.delete("/api/photos/:id", isAuthenticated, async (req, res) => {
    try {
      await storage.deletePhoto(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting photo:", error);
      res.status(500).json({ message: "Failed to delete photo" });
    }
  });

  // Workouts routes (public - anyone can browse workouts)
  app.get("/api/workouts", async (req, res) => {
    try {
      const workouts = await storage.getWorkouts();
      res.json(workouts);
    } catch (error) {
      console.error("Error fetching workouts:", error);
      res.status(500).json({ message: "Failed to fetch workouts" });
    }
  });

  app.get("/api/workouts/:id", async (req, res) => {
    try {
      const workout = await storage.getWorkout(req.params.id);
      if (!workout) {
        return res.status(404).json({ error: "Workout not found" });
      }
      res.json(workout);
    } catch (error) {
      console.error("Error fetching workout:", error);
      res.status(500).json({ message: "Failed to fetch workout" });
    }
  });

  app.post("/api/workouts", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const workout = await storage.createWorkout(req.body);
      res.status(201).json(workout);
    } catch (error) {
      console.error("Error creating workout:", error);
      res.status(500).json({ message: "Failed to create workout" });
    }
  });

  app.patch("/api/workouts/:id", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const updated = await storage.updateWorkout(req.params.id, req.body);
      if (!updated) {
        return res.status(404).json({ error: "Workout not found" });
      }
      res.json(updated);
    } catch (error) {
      console.error("Error updating workout:", error);
      res.status(500).json({ message: "Failed to update workout" });
    }
  });

  app.delete("/api/workouts/:id", isAuthenticated, isAdmin, async (req, res) => {
    try {
      await storage.deleteWorkout(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting workout:", error);
      res.status(500).json({ message: "Failed to delete workout" });
    }
  });

  // Get workout assignments
  app.get("/api/workouts/:id/assignments", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const assignments = await storage.getWorkoutAssignments(req.params.id);
      res.json(assignments);
    } catch (error) {
      console.error("Error fetching workout assignments:", error);
      res.status(500).json({ message: "Failed to fetch workout assignments" });
    }
  });

  // Get all workout assignments (admin only)
  app.get("/api/admin/workout-assignments", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const assignments = await storage.getAllUserWorkoutPlans();
      res.json(assignments);
    } catch (error) {
      console.error("Error fetching all workout assignments:", error);
      res.status(500).json({ message: "Failed to fetch workout assignments" });
    }
  });

  // Exercises routes
  app.get("/api/workouts/:id/exercises", async (req, res) => {
    try {
      const exercises = await storage.getExercises(req.params.id);
      res.json(exercises);
    } catch (error) {
      console.error("Error fetching exercises:", error);
      res.status(500).json({ message: "Failed to fetch exercises" });
    }
  });

  app.post("/api/exercises", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const exercise = await storage.createExercise(req.body);
      res.status(201).json(exercise);
    } catch (error) {
      console.error("Error creating exercise:", error);
      res.status(500).json({ message: "Failed to create exercise" });
    }
  });

  app.patch("/api/exercises/:id", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const updated = await storage.updateExercise(req.params.id, req.body);
      if (!updated) {
        return res.status(404).json({ error: "Exercise not found" });
      }
      res.json(updated);
    } catch (error) {
      console.error("Error updating exercise:", error);
      res.status(500).json({ message: "Failed to update exercise" });
    }
  });

  app.delete("/api/exercises/:id", isAuthenticated, isAdmin, async (req, res) => {
    try {
      await storage.deleteExercise(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting exercise:", error);
      res.status(500).json({ message: "Failed to delete exercise" });
    }
  });

  // Workout Sessions routes
  app.get("/api/sessions", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const sessions = await storage.getSessions(userId);
      res.json(sessions);
    } catch (error) {
      console.error("Error fetching sessions:", error);
      res.status(500).json({ message: "Failed to fetch sessions" });
    }
  });

  app.get("/api/sessions/recent", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const sessions = await storage.getRecentSessions(userId, 10);
      res.json(sessions);
    } catch (error) {
      console.error("Error fetching recent sessions:", error);
      res.status(500).json({ message: "Failed to fetch recent sessions" });
    }
  });

  app.get("/api/sessions/:id", isAuthenticated, async (req, res) => {
    try {
      const session = await storage.getSession(req.params.id);
      if (!session) {
        return res.status(404).json({ error: "Session not found" });
      }
      res.json(session);
    } catch (error) {
      console.error("Error fetching session:", error);
      res.status(500).json({ message: "Failed to fetch session" });
    }
  });

  app.post("/api/sessions", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const session = await storage.createSession({
        ...req.body,
        userId,
      });
      res.status(201).json(session);
    } catch (error) {
      console.error("Error creating session:", error);
      res.status(500).json({ message: "Failed to create session" });
    }
  });

  app.patch("/api/sessions/:id", isAuthenticated, async (req, res) => {
    try {
      const updated = await storage.updateSession(req.params.id, req.body);
      if (!updated) {
        return res.status(404).json({ error: "Session not found" });
      }
      res.json(updated);
    } catch (error) {
      console.error("Error updating session:", error);
      res.status(500).json({ message: "Failed to update session" });
    }
  });

  // Exercise Logs routes
  app.get("/api/sessions/:id/logs", isAuthenticated, async (req, res) => {
    try {
      const logs = await storage.getExerciseLogs(req.params.id);
      res.json(logs);
    } catch (error) {
      console.error("Error fetching exercise logs:", error);
      res.status(500).json({ message: "Failed to fetch exercise logs" });
    }
  });

  app.post("/api/exercise-logs", isAuthenticated, async (req, res) => {
    try {
      const log = await storage.createExerciseLog(req.body);
      res.status(201).json(log);
    } catch (error) {
      console.error("Error creating exercise log:", error);
      res.status(500).json({ message: "Failed to create exercise log" });
    }
  });

  app.patch("/api/exercise-logs/:id", isAuthenticated, async (req, res) => {
    try {
      const updated = await storage.updateExerciseLog(req.params.id, req.body);
      if (!updated) {
        return res.status(404).json({ error: "Exercise log not found" });
      }
      res.json(updated);
    } catch (error) {
      console.error("Error updating exercise log:", error);
      res.status(500).json({ message: "Failed to update exercise log" });
    }
  });

  // Meal Plans routes
  app.get("/api/meal-plans", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const mealPlans = await storage.getMealPlans(userId);
      res.json(mealPlans);
    } catch (error) {
      console.error("Error fetching meal plans:", error);
      res.status(500).json({ message: "Failed to fetch meal plans" });
    }
  });

  app.get("/api/meal-plans/:id", isAuthenticated, async (req, res) => {
    try {
      const mealPlan = await storage.getMealPlan(req.params.id);
      if (!mealPlan) {
        return res.status(404).json({ error: "Meal plan not found" });
      }
      res.json(mealPlan);
    } catch (error) {
      console.error("Error fetching meal plan:", error);
      res.status(500).json({ message: "Failed to fetch meal plan" });
    }
  });

  app.post("/api/meal-plans", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const mealPlan = await storage.createMealPlan({
        ...req.body,
        userId,
      });
      res.status(201).json(mealPlan);
    } catch (error) {
      console.error("Error creating meal plan:", error);
      res.status(500).json({ message: "Failed to create meal plan" });
    }
  });

  app.patch("/api/meal-plans/:id", isAuthenticated, async (req, res) => {
    try {
      const updated = await storage.updateMealPlan(req.params.id, req.body);
      if (!updated) {
        return res.status(404).json({ error: "Meal plan not found" });
      }
      res.json(updated);
    } catch (error) {
      console.error("Error updating meal plan:", error);
      res.status(500).json({ message: "Failed to update meal plan" });
    }
  });

  app.patch("/api/meal-plans/:id/activate", isAuthenticated, async (req, res) => {
    try {
      const updated = await storage.activateMealPlan(req.params.id);
      if (!updated) {
        return res.status(404).json({ error: "Meal plan not found" });
      }
      res.json(updated);
    } catch (error) {
      console.error("Error activating meal plan:", error);
      res.status(500).json({ message: "Failed to activate meal plan" });
    }
  });

  app.patch("/api/meal-plans/:id/deactivate", isAuthenticated, async (req, res) => {
    try {
      const updated = await storage.deactivateMealPlan(req.params.id);
      if (!updated) {
        return res.status(404).json({ error: "Meal plan not found" });
      }
      res.json(updated);
    } catch (error) {
      console.error("Error deactivating meal plan:", error);
      res.status(500).json({ message: "Failed to deactivate meal plan" });
    }
  });

  // Meals routes
  app.get("/api/meal-plans/:id/meals", isAuthenticated, async (req, res) => {
    try {
      const meals = await storage.getMeals(req.params.id);
      res.json(meals);
    } catch (error) {
      console.error("Error fetching meals:", error);
      res.status(500).json({ message: "Failed to fetch meals" });
    }
  });

  app.post("/api/meals", isAuthenticated, async (req, res) => {
    try {
      const meal = await storage.createMeal(req.body);
      res.status(201).json(meal);
    } catch (error) {
      console.error("Error creating meal:", error);
      res.status(500).json({ message: "Failed to create meal" });
    }
  });

  // User Workout Plans routes
  app.get("/api/user-workout-plans", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const plans = await storage.getUserWorkoutPlans(userId);
      res.json(plans);
    } catch (error) {
      console.error("Error fetching user workout plans:", error);
      res.status(500).json({ message: "Failed to fetch user workout plans" });
    }
  });

  app.post("/api/user-workout-plans", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const plan = await storage.createUserWorkoutPlan({
        ...req.body,
        userId,
      });
      res.status(201).json(plan);
    } catch (error) {
      console.error("Error creating user workout plan:", error);
      res.status(500).json({ message: "Failed to create user workout plan" });
    }
  });

  // Admin workout assignment routes
  app.get("/api/admin/users/:id/workout-plans", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const plans = await storage.getUserWorkoutPlans(req.params.id);
      res.json(plans);
    } catch (error) {
      console.error("Error fetching user workout plans:", error);
      res.status(500).json({ message: "Failed to fetch user workout plans" });
    }
  });

  app.post("/api/admin/users/:id/workout-plans", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const plan = await storage.createUserWorkoutPlan({
        ...req.body,
        userId: req.params.id,
      });
      res.status(201).json(plan);
    } catch (error) {
      console.error("Error assigning workout to user:", error);
      res.status(500).json({ message: "Failed to assign workout to user" });
    }
  });

  app.delete("/api/admin/users/:userId/workout-plans/:planId", isAuthenticated, isAdmin, async (req, res) => {
    try {
      await storage.deleteUserWorkoutPlan(req.params.planId);
      res.status(204).send();
    } catch (error) {
      console.error("Error removing workout assignment:", error);
      res.status(500).json({ message: "Failed to remove workout assignment" });
    }
  });

  return httpServer;
}
