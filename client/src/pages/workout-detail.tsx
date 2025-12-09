import { useState, useEffect } from "react";
import { useRoute, useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { ExerciseSetRow } from "@/components/exercise-set-row";
import { EmptyState } from "@/components/empty-state";
import {
  ArrowLeft,
  Clock,
  Dumbbell,
  Play,
  Square,
  ChevronLeft,
  ChevronRight,
  Check,
  Timer,
  RotateCcw,
} from "lucide-react";
import { Link } from "wouter";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { Workout, Exercise, WorkoutSession, ExerciseLog } from "@shared/schema";

type RecordModeState = {
  sessionId: string;
  currentExerciseIndex: number;
  exerciseLogs: Record<string, Record<number, { weight: number; reps: number; completed: boolean }>>;
  startTime: Date;
};

export default function WorkoutDetailPage() {
  const [, params] = useRoute("/workouts/:id");
  const [, setLocation] = useLocation();
  const workoutId = params?.id;

  const [isRecordMode, setIsRecordMode] = useState(false);
  const [recordState, setRecordState] = useState<RecordModeState | null>(null);
  const [elapsedTime, setElapsedTime] = useState(0);

  const { data: workout, isLoading: workoutLoading } = useQuery<Workout>({
    queryKey: ["/api/workouts", workoutId],
    enabled: !!workoutId,
  });

  const { data: exercises = [], isLoading: exercisesLoading } = useQuery<Exercise[]>({
    queryKey: ["/api/workouts", workoutId, "exercises"],
    enabled: !!workoutId,
  });

  const startSessionMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/sessions", {
        workoutId,
        startedAt: new Date().toISOString(),
        status: "in_progress",
      });
      return response.json();
    },
    onSuccess: (session: WorkoutSession) => {
      const initialLogs: RecordModeState["exerciseLogs"] = {};
      exercises.forEach((exercise) => {
        initialLogs[exercise.id] = {};
        for (let i = 1; i <= exercise.sets; i++) {
          initialLogs[exercise.id][i] = { weight: 0, reps: 0, completed: false };
        }
      });

      setRecordState({
        sessionId: session.id,
        currentExerciseIndex: 0,
        exerciseLogs: initialLogs,
        startTime: new Date(),
      });
      setIsRecordMode(true);
      setElapsedTime(0);
    },
  });

  const saveLogMutation = useMutation({
    mutationFn: async (log: {
      sessionId: string;
      exerciseId: string;
      setNumber: number;
      weight: number;
      reps: number;
      completed: boolean;
    }) => {
      await apiRequest("POST", "/api/exercise-logs", log);
    },
  });

  const completeSessionMutation = useMutation({
    mutationFn: async (sessionId: string) => {
      await apiRequest("PATCH", `/api/sessions/${sessionId}`, {
        status: "completed",
        completedAt: new Date().toISOString(),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sessions"] });
      setIsRecordMode(false);
      setRecordState(null);
    },
  });

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isRecordMode && recordState) {
      interval = setInterval(() => {
        setElapsedTime(Math.floor((Date.now() - recordState.startTime.getTime()) / 1000));
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isRecordMode, recordState]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const handleUpdateSet = (
    exerciseId: string,
    setNumber: number,
    field: "weight" | "reps" | "completed",
    value: number | boolean
  ) => {
    if (!recordState) return;

    setRecordState((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        exerciseLogs: {
          ...prev.exerciseLogs,
          [exerciseId]: {
            ...prev.exerciseLogs[exerciseId],
            [setNumber]: {
              ...prev.exerciseLogs[exerciseId][setNumber],
              [field]: value,
            },
          },
        },
      };
    });

    if (field === "completed" && value === true) {
      const log = recordState.exerciseLogs[exerciseId][setNumber];
      saveLogMutation.mutate({
        sessionId: recordState.sessionId,
        exerciseId,
        setNumber,
        weight: log.weight,
        reps: log.reps,
        completed: true,
      });
    }
  };

  const currentExercise = recordState
    ? exercises[recordState.currentExerciseIndex]
    : null;

  const completedSets = recordState
    ? Object.values(recordState.exerciseLogs).reduce(
        (acc, exerciseLogs) =>
          acc + Object.values(exerciseLogs).filter((l) => l.completed).length,
        0
      )
    : 0;

  const totalSets = exercises.reduce((acc, ex) => acc + ex.sets, 0);

  const handleFinishWorkout = () => {
    if (recordState) {
      completeSessionMutation.mutate(recordState.sessionId);
    }
  };

  const handleCancelWorkout = () => {
    setIsRecordMode(false);
    setRecordState(null);
  };

  if (workoutLoading || exercisesLoading) {
    return <WorkoutDetailSkeleton />;
  }

  if (!workout) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <EmptyState
          icon={Dumbbell}
          title="Workout not found"
          description="This workout may have been removed or doesn't exist"
          action={{
            label: "Browse Workouts",
            onClick: () => setLocation("/workouts"),
          }}
          testId="empty-workout-not-found"
        />
      </div>
    );
  }

  if (isRecordMode && recordState && currentExercise) {
    return (
      <div className="min-h-screen flex flex-col" data-testid="page-workout-record">
        <div className="sticky top-0 z-20 bg-primary border-b border-white/10">
          <div className="max-w-3xl mx-auto px-4 py-3">
            <div className="flex items-center justify-between gap-4 mb-3">
              <div className="flex items-center gap-3">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handleCancelWorkout}
                  className="text-white hover:bg-white/10"
                  data-testid="button-cancel-workout"
                  aria-label="Cancel workout and go back"
                >
                  <ArrowLeft className="h-5 w-5" aria-hidden="true" />
                </Button>
                <div>
                  <h1 className="font-semibold text-accent" data-testid="text-workout-name">
                    {workout.name}
                  </h1>
                  <p className="text-sm text-white/60">Recording</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="gap-1 tabular-nums border-accent text-accent" aria-label={`Elapsed time: ${formatTime(elapsedTime)}`}>
                  <Timer className="h-3 w-3" aria-hidden="true" />
                  {formatTime(elapsedTime)}
                </Badge>
              </div>
            </div>
            <div className="space-y-1">
              <div className="flex items-center justify-between text-sm">
                <span className="text-white/60">Progress</span>
                <span className="font-medium text-white">
                  {completedSets} / {totalSets} sets
                </span>
              </div>
              <Progress value={(completedSets / totalSets) * 100} className="h-2 bg-white/20" />
            </div>
          </div>
        </div>

        <div className="flex-1 max-w-3xl mx-auto w-full px-4 py-6">
          <div className="mb-4 sm:mb-6 flex items-center justify-between gap-2 sm:gap-4">
            <Button
              variant="outline"
              size="icon"
              disabled={recordState.currentExerciseIndex === 0}
              onClick={() =>
                setRecordState((prev) =>
                  prev ? { ...prev, currentExerciseIndex: prev.currentExerciseIndex - 1 } : prev
                )
              }
              className="border-primary/30 h-11 w-11 sm:h-10 sm:w-10"
              data-testid="button-prev-exercise"
              aria-label="Previous exercise"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </Button>
            <div className="text-center flex-1 min-w-0">
              <p className="text-xs sm:text-sm text-muted-foreground">
                Exercise {recordState.currentExerciseIndex + 1} of {exercises.length}
              </p>
              <h2 className="text-xl sm:text-2xl font-bold truncate" data-testid="text-current-exercise">
                {currentExercise.name}
              </h2>
              <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                {currentExercise.sets} sets × {currentExercise.reps} reps
                {currentExercise.equipment && <span className="hidden sm:inline"> • {currentExercise.equipment}</span>}
              </p>
            </div>
            <Button
              variant="outline"
              size="icon"
              disabled={recordState.currentExerciseIndex === exercises.length - 1}
              onClick={() =>
                setRecordState((prev) =>
                  prev ? { ...prev, currentExerciseIndex: prev.currentExerciseIndex + 1 } : prev
                )
              }
              className="border-primary/30 h-11 w-11 sm:h-10 sm:w-10"
              data-testid="button-next-exercise"
              aria-label="Next exercise"
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </Button>
          </div>

          <Card className="border-primary/20">
            <CardContent className="p-4 space-y-3">
              {Array.from({ length: currentExercise.sets }, (_, i) => i + 1).map(
                (setNumber) => {
                  const setData = recordState.exerciseLogs[currentExercise.id]?.[setNumber] || {
                    weight: 0,
                    reps: 0,
                    completed: false,
                  };
                  return (
                    <ExerciseSetRow
                      key={setNumber}
                      setNumber={setNumber}
                      weight={setData.weight}
                      reps={setData.reps}
                      completed={setData.completed}
                      onWeightChange={(value) =>
                        handleUpdateSet(currentExercise.id, setNumber, "weight", value)
                      }
                      onRepsChange={(value) =>
                        handleUpdateSet(currentExercise.id, setNumber, "reps", value)
                      }
                      onCompletedChange={(completed) =>
                        handleUpdateSet(currentExercise.id, setNumber, "completed", completed)
                      }
                      testId={`set-row-${setNumber}`}
                    />
                  );
                }
              )}
            </CardContent>
          </Card>

          {currentExercise.notes && (
            <Card className="mt-4 border-primary/20">
              <CardContent className="p-4">
                <p className="text-sm text-muted-foreground">
                  <strong>Notes:</strong> {currentExercise.notes}
                </p>
              </CardContent>
            </Card>
          )}
        </div>

        <div className="sticky bottom-0 bg-background border-t p-3 sm:p-4 safe-area-inset-bottom">
          <div className="max-w-3xl mx-auto flex gap-2 sm:gap-3">
            <Button
              variant="outline"
              size="lg"
              className="flex-1 gap-2 border-primary/30 h-12 sm:h-11"
              onClick={handleCancelWorkout}
              data-testid="button-cancel-session"
              aria-label="Cancel workout"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Cancel</span>
            </Button>
            <Button
              size="lg"
              className="flex-[2] gap-2 bg-accent text-primary hover:bg-accent/90 h-12 sm:h-11 font-bold"
              onClick={handleFinishWorkout}
              disabled={completeSessionMutation.isPending}
              data-testid="button-finish-workout"
            >
              <Check className="h-5 w-5" aria-hidden="true" />
              Finish Workout
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" data-testid="page-workout-detail">
      <div className="bg-primary">
        <div className="max-w-3xl mx-auto px-4 py-6">
          <div className="flex items-center gap-3 mb-6">
            <Link href="/workouts">
              <Button variant="ghost" size="icon" className="text-white hover:bg-white/10" data-testid="button-back">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <div className="flex-1">
              <h1 className="text-2xl font-extrabold text-accent" data-testid="text-workout-name">
                {workout.name}
              </h1>
            </div>
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            <Badge className="bg-accent text-primary border-0 font-semibold">
              {workout.category}
            </Badge>
            <Badge className="bg-white/20 text-white border-0 font-semibold">
              {workout.difficulty}
            </Badge>
            <Badge className="bg-white/20 text-white border-0 gap-1">
              <Clock className="h-3 w-3" />
              {workout.duration} min
            </Badge>
          </div>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-6 pb-24">
        {workout.description && (
          <p className="text-muted-foreground mb-6">{workout.description}</p>
        )}

        {workout.equipment && workout.equipment.length > 0 && (
          <div className="mb-6">
            <h3 className="text-sm font-medium mb-2">Equipment Needed</h3>
            <div className="flex flex-wrap gap-2">
              {workout.equipment.map((item) => (
                <Badge key={item} variant="outline" className="border-primary/30 text-primary">
                  {item}
                </Badge>
              ))}
            </div>
          </div>
        )}

        <Card className="border-primary/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">
              Exercises ({exercises.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {exercises.length > 0 ? (
              <Accordion type="single" collapsible className="w-full">
                {exercises.map((exercise, index) => (
                  <AccordionItem
                    key={exercise.id}
                    value={exercise.id}
                    data-testid={`exercise-${exercise.id}`}
                  >
                    <AccordionTrigger className="hover:no-underline">
                      <div className="flex items-center gap-3 text-left">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-white">
                          {index + 1}
                        </div>
                        <div>
                          <p className="font-medium">{exercise.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {exercise.sets} sets × {exercise.reps}
                          </p>
                        </div>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent>
                      <div className="pl-11 space-y-2 text-sm">
                        <div className="flex items-center gap-4">
                          <span className="text-muted-foreground">Rest:</span>
                          <span>{exercise.restSeconds}s</span>
                        </div>
                        {exercise.equipment && (
                          <div className="flex items-center gap-4">
                            <span className="text-muted-foreground">Equipment:</span>
                            <span>{exercise.equipment}</span>
                          </div>
                        )}
                        {exercise.notes && (
                          <div className="flex items-start gap-4">
                            <span className="text-muted-foreground">Notes:</span>
                            <span>{exercise.notes}</span>
                          </div>
                        )}
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            ) : (
              <EmptyState
                icon={Dumbbell}
                title="No exercises"
                description="This workout doesn't have any exercises yet"
                testId="empty-exercises"
              />
            )}
          </CardContent>
        </Card>
      </div>

      <div className="fixed bottom-0 left-0 right-0 bg-background border-t p-4 z-10">
        <div className="max-w-3xl mx-auto">
          <Button
            size="lg"
            className="w-full gap-2 text-lg bg-primary text-white hover:bg-primary/90"
            onClick={() => startSessionMutation.mutate()}
            disabled={startSessionMutation.isPending || exercises.length === 0}
            data-testid="button-begin-workout"
          >
            {startSessionMutation.isPending ? (
              <>Loading...</>
            ) : (
              <>
                <Play className="h-5 w-5" />
                Begin Workout
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}

function WorkoutDetailSkeleton() {
  return (
    <div className="min-h-screen">
      <div className="bg-primary py-6">
        <div className="max-w-3xl mx-auto px-4">
          <div className="flex items-center gap-3">
            <Skeleton className="h-10 w-10 rounded-md bg-white/20" />
            <Skeleton className="h-7 w-48 bg-white/20" />
          </div>
        </div>
      </div>
      <div className="max-w-3xl mx-auto px-4 py-6">
        <Skeleton className="h-20 w-full mb-6" />
        <Skeleton className="h-64 w-full" />
      </div>
    </div>
  );
}
