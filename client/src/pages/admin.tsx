import { useEffect, useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { Users, Dumbbell, ShieldCheck, Plus, ClipboardList, Trash2, Pencil, Clock, ChevronDown } from "lucide-react";
import { Link } from "wouter";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { User, WorkoutSession, Workout, UserWorkoutPlan, Exercise } from "@shared/schema";

function UserSessionsCard({ userId }: { userId: string }) {
  const { data: sessions = [] } = useQuery<WorkoutSession[]>({
    queryKey: ["/api/admin/users", userId, "sessions"],
  });

  const completedSessions = sessions.filter((s) => s.status === "completed");

  return (
    <div className="text-sm">
      <span className="font-semibold">{completedSessions.length}</span>
      <span className="text-muted-foreground"> workouts</span>
    </div>
  );
}

function EditWorkoutDialog({ workout, users, assignments }: { workout: Workout; users: User[]; assignments: UserWorkoutPlan[] }) {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(workout.name);
  const [description, setDescription] = useState(workout.description || "");
  const [category, setCategory] = useState(workout.category);
  const [difficulty, setDifficulty] = useState(workout.difficulty);
  const [duration, setDuration] = useState(workout.duration);
  const [activeTab, setActiveTab] = useState("details");

  const { data: exercises = [], isLoading: exercisesLoading } = useQuery<Exercise[]>({
    queryKey: ["/api/workouts", workout.id, "exercises"],
    enabled: open,
  });

  const workoutAssignments = assignments.filter((a) => a.workoutId === workout.id);

  const updateMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("PATCH", `/api/workouts/${workout.id}`, {
        name,
        description: description || null,
        category,
        difficulty,
        duration,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/workouts"] });
      toast({ title: "Workout updated", description: `${name} has been updated` });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to update workout", variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("DELETE", `/api/workouts/${workout.id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/workouts"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/workout-assignments"] });
      toast({ title: "Workout deleted" });
      setOpen(false);
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to delete workout", variant: "destructive" });
    },
  });

  const deleteExerciseMutation = useMutation({
    mutationFn: async (exerciseId: string) => {
      await apiRequest("DELETE", `/api/exercises/${exerciseId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/workouts", workout.id, "exercises"] });
      toast({ title: "Exercise removed" });
    },
  });

  const getUserName = (userId: string) => {
    const user = users.find((u) => u.id === userId);
    return user ? `${user.firstName || ""} ${user.lastName || ""}`.trim() || user.email : "Unknown";
  };

  const categories = ["Strength", "Cardio", "HIIT", "Flexibility", "Full Body", "Upper Body", "Lower Body", "Core"];
  const difficulties = ["Beginner", "Intermediate", "Advanced"];

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" data-testid={`button-edit-workout-${workout.id}`}>
          <Pencil className="h-4 w-4" />
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto" aria-describedby={undefined}>
        <DialogHeader>
          <DialogTitle>Edit Workout: {workout.name}</DialogTitle>
        </DialogHeader>
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="details" data-testid="tab-details">Details</TabsTrigger>
            <TabsTrigger value="exercises" data-testid="tab-exercises">
              Exercises ({exercises.length})
            </TabsTrigger>
            <TabsTrigger value="assigned" data-testid="tab-assigned">
              Assigned ({workoutAssignments.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="details" className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label htmlFor="workout-name">Name</Label>
              <Input
                id="workout-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                data-testid="input-workout-name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="workout-description">Description</Label>
              <Textarea
                id="workout-description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                data-testid="input-workout-description"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Category</Label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger data-testid="select-category">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((cat) => (
                      <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Difficulty</Label>
                <Select value={difficulty} onValueChange={setDifficulty}>
                  <SelectTrigger data-testid="select-difficulty">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {difficulties.map((diff) => (
                      <SelectItem key={diff} value={diff}>{diff}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="workout-duration">Duration (minutes)</Label>
              <Input
                id="workout-duration"
                type="number"
                value={duration}
                onChange={(e) => setDuration(parseInt(e.target.value) || 0)}
                data-testid="input-workout-duration"
              />
            </div>

            <div className="flex gap-2 pt-4">
              <Button
                onClick={() => updateMutation.mutate()}
                disabled={!name || updateMutation.isPending}
                className="flex-1"
                data-testid="button-save-workout"
              >
                {updateMutation.isPending ? "Saving..." : "Save Changes"}
              </Button>
              <Button
                variant="destructive"
                onClick={() => {
                  if (confirm("Are you sure you want to delete this workout? This will also remove it from all assigned users.")) {
                    deleteMutation.mutate();
                  }
                }}
                disabled={deleteMutation.isPending}
                data-testid="button-delete-workout"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="exercises" className="mt-4">
            {exercisesLoading ? (
              <div className="text-center py-8 text-muted-foreground">Loading exercises...</div>
            ) : exercises.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No exercises in this workout yet
              </div>
            ) : (
              <div className="space-y-2">
                {exercises.map((exercise, index) => (
                  <div
                    key={exercise.id}
                    className="flex items-center justify-between p-3 bg-muted/50 rounded-lg"
                    data-testid={`exercise-row-${exercise.id}`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-white">
                        {index + 1}
                      </div>
                      <div>
                        <div className="font-medium text-sm">{exercise.name}</div>
                        <div className="text-xs text-muted-foreground">
                          {exercise.sets} sets × {exercise.reps} reps
                          {exercise.equipment && ` • ${exercise.equipment}`}
                        </div>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => deleteExerciseMutation.mutate(exercise.id)}
                      aria-label="Remove exercise"
                      data-testid={`button-remove-exercise-${exercise.id}`}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="assigned" className="mt-4">
            {workoutAssignments.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                This workout is not assigned to any users
              </div>
            ) : (
              <div className="space-y-2">
                {workoutAssignments.map((assignment) => (
                  <div
                    key={assignment.id}
                    className="flex items-center justify-between p-3 bg-muted/50 rounded-lg"
                    data-testid={`assignment-row-${assignment.id}`}
                  >
                    <div>
                      <div className="font-medium text-sm">{getUserName(assignment.userId)}</div>
                      {assignment.scheduledDay && (
                        <div className="text-xs text-muted-foreground">{assignment.scheduledDay}</div>
                      )}
                    </div>
                    <Badge variant={assignment.active ? "default" : "secondary"}>
                      {assignment.active ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}

function AssignWorkoutDialog({ user, workouts }: { user: User; workouts: Workout[] }) {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [selectedWorkout, setSelectedWorkout] = useState<string>("");
  const [selectedDay, setSelectedDay] = useState<string>("");

  const { data: assignedPlans = [] } = useQuery<UserWorkoutPlan[]>({
    queryKey: ["/api/admin/users", user.id, "workout-plans"],
    enabled: open,
  });

  const assignMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", `/api/admin/users/${user.id}/workout-plans`, {
        workoutId: selectedWorkout,
        scheduledDay: selectedDay || null,
        active: true,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users", user.id, "workout-plans"] });
      toast({ title: "Workout assigned", description: `Workout assigned to ${user.firstName || user.email}` });
      setSelectedWorkout("");
      setSelectedDay("");
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to assign workout", variant: "destructive" });
    },
  });

  const removeMutation = useMutation({
    mutationFn: async (planId: string) => {
      await apiRequest("DELETE", `/api/admin/users/${user.id}/workout-plans/${planId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users", user.id, "workout-plans"] });
      toast({ title: "Workout removed" });
    },
  });

  const getWorkoutName = (workoutId: string) => {
    return workouts.find((w) => w.id === workoutId)?.name || "Unknown";
  };

  const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-1" data-testid={`button-assign-workout-${user.id}`}>
          <ClipboardList className="h-4 w-4" aria-hidden="true" />
          Assign
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Assign Workouts to {user.firstName || user.email}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Select Workout</label>
            <Select value={selectedWorkout} onValueChange={setSelectedWorkout}>
              <SelectTrigger data-testid="select-workout-assign">
                <SelectValue placeholder="Choose a workout..." />
              </SelectTrigger>
              <SelectContent>
                {workouts.map((workout) => (
                  <SelectItem key={workout.id} value={workout.id}>
                    {workout.name} ({workout.category})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Scheduled Day (optional)</label>
            <Select value={selectedDay} onValueChange={setSelectedDay}>
              <SelectTrigger data-testid="select-day-assign">
                <SelectValue placeholder="Any day" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="any">Any day</SelectItem>
                {days.map((day) => (
                  <SelectItem key={day} value={day}>
                    {day}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Button
            onClick={() => assignMutation.mutate()}
            disabled={!selectedWorkout || assignMutation.isPending}
            className="w-full"
            data-testid="button-confirm-assign"
          >
            {assignMutation.isPending ? "Assigning..." : "Assign Workout"}
          </Button>

          {assignedPlans.length > 0 && (
            <div className="pt-4 border-t">
              <h4 className="text-sm font-medium mb-2">Currently Assigned ({assignedPlans.length})</h4>
              <div className="space-y-2">
                {assignedPlans.map((plan) => (
                  <div
                    key={plan.id}
                    className="flex items-center justify-between p-2 bg-muted/50 rounded"
                    data-testid={`assigned-plan-${plan.id}`}
                  >
                    <div>
                      <div className="font-medium text-sm">{getWorkoutName(plan.workoutId)}</div>
                      {plan.scheduledDay && (
                        <div className="text-xs text-muted-foreground">{plan.scheduledDay}</div>
                      )}
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeMutation.mutate(plan.id)}
                      aria-label="Remove workout assignment"
                      data-testid={`button-remove-plan-${plan.id}`}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" aria-hidden="true" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function AdminPage() {
  const { toast } = useToast();
  const { user: currentUser, isAuthenticated, isLoading: authLoading } = useAuth();

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You need to be logged in. Redirecting...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
    }
  }, [isAuthenticated, authLoading, toast]);

  const { data: users = [], isLoading } = useQuery<User[]>({
    queryKey: ["/api/admin/users"],
    enabled: isAuthenticated && currentUser?.role === "admin",
  });

  const { data: workouts = [] } = useQuery<Workout[]>({
    queryKey: ["/api/workouts"],
    enabled: isAuthenticated && currentUser?.role === "admin",
  });

  const { data: allAssignments = [] } = useQuery<UserWorkoutPlan[]>({
    queryKey: ["/api/admin/workout-assignments"],
    enabled: isAuthenticated && currentUser?.role === "admin",
  });

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen" data-testid="page-admin-loading">
        <div className="bg-primary py-12">
          <div className="max-w-6xl mx-auto px-4 md:px-8">
            <Skeleton className="h-10 w-64 bg-white/20" />
            <Skeleton className="h-6 w-48 mt-2 bg-white/20" />
          </div>
        </div>
        <div className="max-w-6xl mx-auto px-4 md:px-8 py-8 space-y-6">
          <div className="grid md:grid-cols-4 gap-4 -mt-8">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-32" />
            ))}
          </div>
          <Skeleton className="h-96" />
        </div>
      </div>
    );
  }

  if (currentUser?.role !== "admin") {
    return (
      <div className="flex items-center justify-center min-h-[60vh]" data-testid="page-admin-denied">
        <Card className="max-w-md border-primary/20">
          <CardContent className="pt-6 text-center">
            <div className="h-16 w-16 mx-auto bg-primary/10 rounded-full flex items-center justify-center mb-4">
              <ShieldCheck className="h-8 w-8 text-primary" />
            </div>
            <h2 className="text-2xl font-bold mb-2">Access Denied</h2>
            <p className="text-muted-foreground">
              You don't have permission to access the admin dashboard.
              Please contact an administrator if you believe this is an error.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const totalUsers = users.length;
  const adminUsers = users.filter((u) => u.role === "admin").length;
  const regularUsers = users.filter((u) => u.role === "user").length;

  return (
    <div className="min-h-screen" data-testid="page-admin">
      <div className="bg-primary">
        <div className="max-w-6xl mx-auto px-4 md:px-8 py-12">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-4xl md:text-5xl font-extrabold text-accent mb-2">Admin Dashboard</h1>
              <p className="text-white/70 text-lg">Manage users and assign workouts</p>
            </div>
            <Link href="/admin/workout-builder">
              <Button className="bg-accent text-primary hover:bg-accent/90 gap-2" data-testid="button-workout-builder">
                <Plus className="h-4 w-4" aria-hidden="true" />
                Build Workout
              </Button>
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 md:px-8 py-8 space-y-6">
        <div className="grid md:grid-cols-4 gap-4 -mt-8">
          <Card className="border-primary/20">
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Users</CardTitle>
              <div className="h-10 w-10 bg-primary rounded-lg flex items-center justify-center">
                <Users className="h-5 w-5 text-white" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold" data-testid="stat-total-users">{totalUsers}</div>
            </CardContent>
          </Card>

          <Card className="border-primary/20">
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Admins</CardTitle>
              <div className="h-10 w-10 bg-primary rounded-lg flex items-center justify-center">
                <ShieldCheck className="h-5 w-5 text-white" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold" data-testid="stat-admin-users">{adminUsers}</div>
            </CardContent>
          </Card>

          <Card className="border-primary/20">
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Regular Users</CardTitle>
              <div className="h-10 w-10 bg-primary rounded-lg flex items-center justify-center">
                <Users className="h-5 w-5 text-white" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold" data-testid="stat-regular-users">{regularUsers}</div>
            </CardContent>
          </Card>

          <Card className="border-primary/20">
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Platform</CardTitle>
              <div className="h-10 w-10 bg-accent rounded-lg flex items-center justify-center">
                <Dumbbell className="h-5 w-5 text-primary" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-accent">Active</div>
            </CardContent>
          </Card>
        </div>

        <Card className="border-primary/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5 text-primary" />
              All Users
            </CardTitle>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <Table className="min-w-[800px]">
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Goal</TableHead>
                  <TableHead>Activity</TableHead>
                  <TableHead>Joined</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((user) => (
                  <TableRow key={user.id} data-testid={`row-user-${user.id}`}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="h-9 w-9 border-2 border-primary/20">
                          <AvatarImage src={user.profileImageUrl || undefined} />
                          <AvatarFallback className="bg-primary text-white">
                            {(user.firstName?.[0] || "") + (user.lastName?.[0] || "") || "U"}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="font-medium">
                            {user.firstName} {user.lastName}
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {user.email || "—"}
                    </TableCell>
                    <TableCell>
                      <Badge 
                        variant={user.role === "admin" ? "default" : "secondary"}
                        className={user.role === "admin" ? "bg-accent text-primary" : ""}
                      >
                        {user.role}
                      </Badge>
                    </TableCell>
                    <TableCell className="max-w-[200px] truncate">
                      {user.goal || "—"}
                    </TableCell>
                    <TableCell>
                      <UserSessionsCard userId={user.id} />
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {user.createdAt
                        ? new Date(user.createdAt).toLocaleDateString()
                        : "—"}
                    </TableCell>
                    <TableCell>
                      <AssignWorkoutDialog user={user} workouts={workouts} />
                    </TableCell>
                  </TableRow>
                ))}
                {users.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                      No users found
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card className="border-primary/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Dumbbell className="h-5 w-5 text-primary" />
              All Workouts ({workouts.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <Table className="min-w-[700px]">
              <TableHeader>
                <TableRow>
                  <TableHead>Workout</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Difficulty</TableHead>
                  <TableHead>Duration</TableHead>
                  <TableHead>Assigned To</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {workouts.map((workout) => {
                  const workoutAssignments = allAssignments.filter((a) => a.workoutId === workout.id);
                  const assignedUsers = workoutAssignments
                    .map((a) => {
                      const user = users.find((u) => u.id === a.userId);
                      return user ? `${user.firstName || ""} ${user.lastName || ""}`.trim() || user.email : null;
                    })
                    .filter(Boolean);
                  
                  return (
                    <TableRow key={workout.id} data-testid={`row-workout-${workout.id}`}>
                      <TableCell>
                        <div className="font-medium">{workout.name}</div>
                        {workout.description && (
                          <div className="text-xs text-muted-foreground truncate max-w-[200px]">
                            {workout.description}
                          </div>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge className="bg-primary/10 text-primary border-0">
                          {workout.category}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="border-primary/30">
                          {workout.difficulty}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1 text-muted-foreground">
                          <Clock className="h-3 w-3" />
                          {workout.duration} min
                        </div>
                      </TableCell>
                      <TableCell>
                        {assignedUsers.length > 0 ? (
                          <div className="flex flex-wrap gap-1">
                            {assignedUsers.slice(0, 2).map((name, i) => (
                              <Badge key={i} variant="secondary" className="text-xs">
                                {name}
                              </Badge>
                            ))}
                            {assignedUsers.length > 2 && (
                              <Badge variant="secondary" className="text-xs">
                                +{assignedUsers.length - 2} more
                              </Badge>
                            )}
                          </div>
                        ) : (
                          <span className="text-muted-foreground text-sm">—</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <EditWorkoutDialog 
                          workout={workout} 
                          users={users} 
                          assignments={allAssignments}
                        />
                      </TableCell>
                    </TableRow>
                  );
                })}
                {workouts.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                      No workouts found. Create one with the Build Workout button above.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
