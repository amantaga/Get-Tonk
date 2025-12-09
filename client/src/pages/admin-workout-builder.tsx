import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Plus, Trash2, GripVertical, Dumbbell } from "lucide-react";
import { Link } from "wouter";
import type { Workout } from "@shared/schema";

const workoutFormSchema = z.object({
  name: z.string().min(1, "Name is required"),
  description: z.string().optional(),
  category: z.string().min(1, "Category is required"),
  difficulty: z.string().min(1, "Difficulty is required"),
  duration: z.coerce.number().min(1, "Duration must be at least 1 minute"),
});

const exerciseSchema = z.object({
  name: z.string().min(1, "Exercise name is required"),
  sets: z.coerce.number().min(1, "At least 1 set required"),
  reps: z.string().min(1, "Reps required"),
  restSeconds: z.coerce.number().min(0, "Rest time must be positive"),
  equipment: z.string().optional(),
  notes: z.string().optional(),
});

type WorkoutFormData = z.infer<typeof workoutFormSchema>;
type ExerciseFormData = z.infer<typeof exerciseSchema>;

const categories = ["Strength", "Cardio", "HIIT", "Flexibility"];
const difficulties = ["Beginner", "Intermediate", "Advanced"];

export default function AdminWorkoutBuilderPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [exercises, setExercises] = useState<(ExerciseFormData & { id: string })[]>([]);
  const [isAddingExercise, setIsAddingExercise] = useState(false);

  const workoutForm = useForm<WorkoutFormData>({
    resolver: zodResolver(workoutFormSchema),
    defaultValues: {
      name: "",
      description: "",
      category: "",
      difficulty: "",
      duration: 30,
    },
  });

  const exerciseForm = useForm<ExerciseFormData>({
    resolver: zodResolver(exerciseSchema),
    defaultValues: {
      name: "",
      sets: 3,
      reps: "10",
      restSeconds: 60,
      equipment: "",
      notes: "",
    },
  });

  const createWorkoutMutation = useMutation({
    mutationFn: async (data: WorkoutFormData) => {
      const response = await apiRequest("POST", "/api/workouts", data);
      return response.json() as Promise<Workout>;
    },
  });

  const createExerciseMutation = useMutation({
    mutationFn: async (data: { workoutId: string; exercise: ExerciseFormData; orderIndex: number }) => {
      await apiRequest("POST", "/api/exercises", {
        workoutId: data.workoutId,
        name: data.exercise.name,
        sets: data.exercise.sets,
        reps: data.exercise.reps,
        restSeconds: data.exercise.restSeconds,
        equipment: data.exercise.equipment || null,
        notes: data.exercise.notes || null,
        orderIndex: data.orderIndex,
      });
    },
  });

  const handleAddExercise = (data: ExerciseFormData) => {
    setExercises((prev) => [...prev, { ...data, id: crypto.randomUUID() }]);
    exerciseForm.reset();
    setIsAddingExercise(false);
  };

  const handleRemoveExercise = (id: string) => {
    setExercises((prev) => prev.filter((e) => e.id !== id));
  };

  const handleSaveWorkout = async (workoutData: WorkoutFormData) => {
    if (exercises.length === 0) {
      toast({
        title: "No exercises",
        description: "Please add at least one exercise to the workout",
        variant: "destructive",
      });
      return;
    }

    try {
      const workout = await createWorkoutMutation.mutateAsync(workoutData);

      for (let i = 0; i < exercises.length; i++) {
        await createExerciseMutation.mutateAsync({
          workoutId: workout.id,
          exercise: exercises[i],
          orderIndex: i,
        });
      }

      queryClient.invalidateQueries({ queryKey: ["/api/workouts"] });
      toast({
        title: "Workout created",
        description: `"${workout.name}" has been saved with ${exercises.length} exercises`,
      });
      setLocation("/admin");
    } catch {
      toast({
        title: "Error",
        description: "Failed to create workout",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen" data-testid="page-admin-workout-builder">
      <div className="bg-primary">
        <div className="max-w-4xl mx-auto px-4 md:px-8 py-8">
          <Link href="/admin">
            <Button variant="ghost" className="text-white/80 hover:text-white hover:bg-white/10 mb-4" data-testid="button-back-admin">
              <ArrowLeft className="h-4 w-4 mr-2" aria-hidden="true" />
              Back to Admin
            </Button>
          </Link>
          <h1 className="text-4xl md:text-5xl font-extrabold text-accent mb-2">Workout Builder</h1>
          <p className="text-white/70 text-lg">Create custom workouts for your clients</p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 md:px-8 py-8 space-y-6">
        <Card className="border-primary/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Dumbbell className="h-5 w-5 text-primary" aria-hidden="true" />
              Workout Details
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Form {...workoutForm}>
              <form className="space-y-4">
                <FormField
                  control={workoutForm.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Workout Name</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Full Body Power" {...field} data-testid="input-workout-name" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={workoutForm.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Describe the workout..."
                          {...field}
                          data-testid="input-workout-description"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <FormField
                    control={workoutForm.control}
                    name="category"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Category</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-category">
                              <SelectValue placeholder="Select category" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {categories.map((cat) => (
                              <SelectItem key={cat} value={cat}>
                                {cat}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={workoutForm.control}
                    name="difficulty"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Difficulty</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-difficulty">
                              <SelectValue placeholder="Select difficulty" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {difficulties.map((diff) => (
                              <SelectItem key={diff} value={diff}>
                                {diff}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={workoutForm.control}
                    name="duration"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Duration (minutes)</FormLabel>
                        <FormControl>
                          <Input type="number" min={1} {...field} data-testid="input-duration" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>

        <Card className="border-primary/20">
          <CardHeader className="flex flex-row items-center justify-between gap-2">
            <CardTitle>Exercises ({exercises.length})</CardTitle>
            {!isAddingExercise && (
              <Button onClick={() => setIsAddingExercise(true)} data-testid="button-add-exercise">
                <Plus className="h-4 w-4 mr-2" aria-hidden="true" />
                Add Exercise
              </Button>
            )}
          </CardHeader>
          <CardContent className="space-y-4">
            {isAddingExercise && (
              <Card className="border-accent/50 bg-accent/5">
                <CardContent className="pt-4">
                  <Form {...exerciseForm}>
                    <form onSubmit={exerciseForm.handleSubmit(handleAddExercise)} className="space-y-4">
                      <FormField
                        control={exerciseForm.control}
                        name="name"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Exercise Name</FormLabel>
                            <FormControl>
                              <Input placeholder="e.g., Barbell Squat" {...field} data-testid="input-exercise-name" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <FormField
                          control={exerciseForm.control}
                          name="sets"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Sets</FormLabel>
                              <FormControl>
                                <Input type="number" min={1} {...field} data-testid="input-sets" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={exerciseForm.control}
                          name="reps"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Reps</FormLabel>
                              <FormControl>
                                <Input placeholder="e.g., 8-12" {...field} data-testid="input-reps" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={exerciseForm.control}
                          name="restSeconds"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Rest (sec)</FormLabel>
                              <FormControl>
                                <Input type="number" min={0} {...field} data-testid="input-rest" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={exerciseForm.control}
                          name="equipment"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Equipment</FormLabel>
                              <FormControl>
                                <Input placeholder="Optional" {...field} data-testid="input-equipment" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <FormField
                        control={exerciseForm.control}
                        name="notes"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Notes</FormLabel>
                            <FormControl>
                              <Input placeholder="Optional coaching cues" {...field} data-testid="input-notes" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <div className="flex gap-2">
                        <Button type="submit" data-testid="button-save-exercise">
                          Add Exercise
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => {
                            setIsAddingExercise(false);
                            exerciseForm.reset();
                          }}
                          data-testid="button-cancel-exercise"
                        >
                          Cancel
                        </Button>
                      </div>
                    </form>
                  </Form>
                </CardContent>
              </Card>
            )}

            {exercises.length === 0 && !isAddingExercise && (
              <div className="text-center py-8 text-muted-foreground">
                <Dumbbell className="h-12 w-12 mx-auto mb-4 opacity-30" aria-hidden="true" />
                <p>No exercises added yet</p>
                <p className="text-sm">Click "Add Exercise" to get started</p>
              </div>
            )}

            {exercises.map((exercise, index) => (
              <div
                key={exercise.id}
                className="flex items-center gap-3 p-4 bg-muted/50 rounded-lg"
                data-testid={`exercise-row-${index}`}
              >
                <GripVertical className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
                <div className="flex-1">
                  <div className="font-semibold">{exercise.name}</div>
                  <div className="text-sm text-muted-foreground">
                    {exercise.sets} sets × {exercise.reps} reps • {exercise.restSeconds}s rest
                    {exercise.equipment && ` • ${exercise.equipment}`}
                  </div>
                  {exercise.notes && (
                    <div className="text-xs text-muted-foreground mt-1">{exercise.notes}</div>
                  )}
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleRemoveExercise(exercise.id)}
                  aria-label={`Remove ${exercise.name}`}
                  data-testid={`button-remove-exercise-${index}`}
                >
                  <Trash2 className="h-4 w-4 text-destructive" aria-hidden="true" />
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>

        <div className="flex gap-4">
          <Button
            className="flex-1 bg-accent text-primary hover:bg-accent/90"
            onClick={workoutForm.handleSubmit(handleSaveWorkout)}
            disabled={createWorkoutMutation.isPending}
            data-testid="button-save-workout"
          >
            {createWorkoutMutation.isPending ? "Saving..." : "Save Workout"}
          </Button>
          <Link href="/admin">
            <Button variant="outline" className="border-primary/30" data-testid="button-cancel-workout">
              Cancel
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
