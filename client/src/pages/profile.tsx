import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { StatCard } from "@/components/stat-card";
import { PhotoGallery } from "@/components/photo-gallery";
import { MealPlanCard } from "@/components/meal-plan-card";
import { EmptyState } from "@/components/empty-state";
import {
  Scale,
  Ruler,
  Target,
  Flame,
  Dumbbell,
  UtensilsCrossed,
  Camera,
  Edit2,
  TrendingUp,
  Calendar,
} from "lucide-react";
import { Link } from "wouter";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { User, Photo, Measurement, MealPlan, Workout, WorkoutSession } from "@shared/schema";

export default function ProfilePage() {
  const [activeTab, setActiveTab] = useState("overview");

  const { data: user, isLoading: userLoading } = useQuery<User>({
    queryKey: ["/api/user"],
  });

  const { data: photos = [], isLoading: photosLoading } = useQuery<Photo[]>({
    queryKey: ["/api/photos"],
  });

  const { data: measurements = [] } = useQuery<Measurement[]>({
    queryKey: ["/api/measurements"],
  });

  const { data: mealPlans = [] } = useQuery<MealPlan[]>({
    queryKey: ["/api/meal-plans"],
  });

  const { data: workouts = [] } = useQuery<Workout[]>({
    queryKey: ["/api/workouts"],
  });

  const { data: recentSessions = [] } = useQuery<WorkoutSession[]>({
    queryKey: ["/api/sessions/recent"],
  });

  const activateMealPlanMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("PATCH", `/api/meal-plans/${id}/activate`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/meal-plans"] });
    },
  });

  const deactivateMealPlanMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("PATCH", `/api/meal-plans/${id}/deactivate`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/meal-plans"] });
    },
  });

  const latestMeasurement = measurements[0];
  const activeMealPlan = mealPlans.find((mp) => mp.active);
  const completedWorkouts = recentSessions.filter((s) => s.status === "completed").length;

  if (userLoading) {
    return <ProfileSkeleton />;
  }

  return (
    <div className="min-h-screen" data-testid="page-profile">
      <div className="relative bg-primary overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 right-10 w-64 h-64 bg-accent rounded-full blur-3xl" />
          <div className="absolute bottom-10 left-10 w-48 h-48 bg-accent rounded-full blur-3xl" />
        </div>
        <div className="max-w-6xl mx-auto px-4 md:px-8 py-12 relative z-10">
          <div className="flex flex-col md:flex-row md:items-center gap-6">
            <Avatar className="h-28 w-28 border-4 border-accent shadow-lg">
              <AvatarImage src={user?.profileImageUrl || undefined} />
              <AvatarFallback className="text-3xl font-bold bg-accent text-primary">
                {user?.firstName?.charAt(0) || user?.email?.charAt(0) || "U"}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <h1 className="text-3xl md:text-4xl font-extrabold text-accent" data-testid="text-user-name">
                {user?.firstName ? `${user.firstName} ${user.lastName || ""}`.trim() : user?.email || "Welcome"}
              </h1>
              {user?.goal && (
                <p className="text-lg text-white/80 flex items-center gap-2 mt-2">
                  <Target className="h-5 w-5 text-accent" />
                  {user.goal}
                </p>
              )}
            </div>
            <Button 
              variant="outline" 
              className="gap-2 border-white/30 text-white hover:bg-white/10" 
              data-testid="button-edit-profile"
            >
              <Edit2 className="h-4 w-4" />
              Edit Profile
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 md:px-8 py-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8 -mt-8">
          <StatCard
            label="Current Weight"
            value={user?.currentWeight ? `${user.currentWeight} lbs` : "--"}
            icon={Scale}
            testId="stat-current-weight"
          />
          <StatCard
            label="Target Weight"
            value={user?.targetWeight ? `${user.targetWeight} lbs` : "--"}
            icon={Target}
            testId="stat-target-weight"
          />
          <StatCard
            label="Height"
            value={user?.height ? `${user.height}"` : "--"}
            icon={Ruler}
            testId="stat-height"
          />
          <StatCard
            label="Streak"
            value={`${user?.streak || 0} days`}
            icon={Flame}
            trend={user?.streak && user.streak > 0 ? { value: 12, positive: true } : undefined}
            testId="stat-streak"
          />
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 md:w-auto md:inline-flex bg-primary/10">
            <TabsTrigger value="overview" className="data-[state=active]:bg-primary data-[state=active]:text-white" data-testid="tab-overview">
              <TrendingUp className="h-4 w-4 mr-2 hidden md:block" />
              Overview
            </TabsTrigger>
            <TabsTrigger value="workouts" className="data-[state=active]:bg-primary data-[state=active]:text-white" data-testid="tab-workouts">
              <Dumbbell className="h-4 w-4 mr-2 hidden md:block" />
              Workouts
            </TabsTrigger>
            <TabsTrigger value="meals" className="data-[state=active]:bg-primary data-[state=active]:text-white" data-testid="tab-meals">
              <UtensilsCrossed className="h-4 w-4 mr-2 hidden md:block" />
              Meals
            </TabsTrigger>
            <TabsTrigger value="photos" className="data-[state=active]:bg-primary data-[state=active]:text-white" data-testid="tab-photos">
              <Camera className="h-4 w-4 mr-2 hidden md:block" />
              Photos
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <Card className="border-primary/20">
                <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
                  <CardTitle className="text-lg">Body Measurements</CardTitle>
                  <Button variant="ghost" size="sm" className="text-primary" data-testid="button-add-measurement">
                    Add
                  </Button>
                </CardHeader>
                <CardContent>
                  {latestMeasurement ? (
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <p className="text-xs uppercase tracking-wide text-muted-foreground">
                          Chest
                        </p>
                        <p className="text-xl font-semibold">
                          {latestMeasurement.chest || "--"}"
                        </p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-xs uppercase tracking-wide text-muted-foreground">
                          Waist
                        </p>
                        <p className="text-xl font-semibold">
                          {latestMeasurement.waist || "--"}"
                        </p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-xs uppercase tracking-wide text-muted-foreground">
                          Hips
                        </p>
                        <p className="text-xl font-semibold">
                          {latestMeasurement.hips || "--"}"
                        </p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-xs uppercase tracking-wide text-muted-foreground">
                          Body Fat
                        </p>
                        <p className="text-xl font-semibold">
                          {latestMeasurement.bodyFat || "--"}%
                        </p>
                      </div>
                    </div>
                  ) : (
                    <EmptyState
                      icon={Ruler}
                      title="No measurements yet"
                      description="Track your body measurements to monitor progress"
                      testId="empty-measurements"
                    />
                  )}
                </CardContent>
              </Card>

              <Card className="border-primary/20">
                <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
                  <CardTitle className="text-lg">Active Meal Plan</CardTitle>
                  <Link href="/meals">
                    <Button variant="ghost" size="sm" className="text-primary" data-testid="button-view-meal-plans">
                      View All
                    </Button>
                  </Link>
                </CardHeader>
                <CardContent>
                  {activeMealPlan ? (
                    <MealPlanCard mealPlan={activeMealPlan} />
                  ) : (
                    <EmptyState
                      icon={UtensilsCrossed}
                      title="No active meal plan"
                      description="Set up a meal plan to track your nutrition"
                      testId="empty-meal-plan"
                    />
                  )}
                </CardContent>
              </Card>
            </div>

            <Card className="border-primary/20">
              <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
                <CardTitle className="text-lg">Recent Activity</CardTitle>
                <Link href="/progress">
                  <Button variant="ghost" size="sm" className="text-primary" data-testid="button-view-activity">
                    View All
                  </Button>
                </Link>
              </CardHeader>
              <CardContent>
                {recentSessions.length > 0 ? (
                  <div className="space-y-3">
                    {recentSessions.slice(0, 5).map((session) => {
                      const workout = workouts.find((w) => w.id === session.workoutId);
                      return (
                        <div
                          key={session.id}
                          className="flex items-center gap-3 p-3 rounded-lg bg-primary/5"
                          data-testid={`activity-${session.id}`}
                        >
                          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
                            <Dumbbell className="h-5 w-5 text-white" />
                          </div>
                          <div className="flex-1">
                            <p className="font-medium">{workout?.name || "Workout"}</p>
                            <p className="text-sm text-muted-foreground">
                              {new Date(session.startedAt).toLocaleDateString()}
                            </p>
                          </div>
                          <Badge
                            variant={session.status === "completed" ? "default" : "secondary"}
                            className={session.status === "completed" ? "bg-accent text-primary" : ""}
                          >
                            {session.status}
                          </Badge>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <EmptyState
                    icon={Calendar}
                    title="No recent activity"
                    description="Start a workout to see your activity here"
                    testId="empty-activity"
                  />
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="workouts" className="space-y-6">
            <Card className="border-primary/20">
              <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
                <CardTitle className="text-lg">My Workout Plans</CardTitle>
                <Link href="/workouts">
                  <Button size="sm" className="bg-primary text-white hover:bg-primary/90" data-testid="button-browse-workouts">
                    Browse Workouts
                  </Button>
                </Link>
              </CardHeader>
              <CardContent>
                {workouts.length > 0 ? (
                  <div className="grid md:grid-cols-2 gap-4">
                    {workouts.slice(0, 4).map((workout) => (
                      <Link key={workout.id} href={`/workouts/${workout.id}`}>
                        <Card className="p-4 hover-elevate cursor-pointer border-primary/20">
                          <div className="flex items-center gap-3">
                            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary">
                              <Dumbbell className="h-6 w-6 text-white" />
                            </div>
                            <div className="flex-1">
                              <p className="font-semibold">{workout.name}</p>
                              <p className="text-sm text-muted-foreground">
                                {workout.duration} min • {workout.difficulty}
                              </p>
                            </div>
                          </div>
                        </Card>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <EmptyState
                    icon={Dumbbell}
                    title="No workouts yet"
                    description="Browse our workout gallery to find your perfect routine"
                    action={{
                      label: "Browse Workouts",
                      onClick: () => {},
                    }}
                    testId="empty-workouts"
                  />
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="meals" className="space-y-6">
            <div className="space-y-4">
              {mealPlans.length > 0 ? (
                mealPlans.map((plan) => (
                  <MealPlanCard
                    key={plan.id}
                    mealPlan={plan}
                    onSelect={() => activateMealPlanMutation.mutate(plan.id)}
                    onDeselect={() => deactivateMealPlanMutation.mutate(plan.id)}
                  />
                ))
              ) : (
                <Card className="p-8 border-primary/20">
                  <EmptyState
                    icon={UtensilsCrossed}
                    title="No meal plans yet"
                    description="Create a meal plan to track your nutrition goals"
                    action={{
                      label: "Create Meal Plan",
                      onClick: () => {},
                    }}
                    testId="empty-meal-plans"
                  />
                </Card>
              )}
            </div>
          </TabsContent>

          <TabsContent value="photos" className="space-y-6">
            <Card className="border-primary/20">
              <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
                <CardTitle className="text-lg">Progress Photos</CardTitle>
              </CardHeader>
              <CardContent>
                {photosLoading ? (
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {[1, 2, 3].map((i) => (
                      <Skeleton key={i} className="aspect-square rounded-lg" />
                    ))}
                  </div>
                ) : (
                  <PhotoGallery
                    photos={photos}
                    editable
                    onAddPhoto={() => {}}
                    onRemovePhoto={() => {}}
                  />
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

function ProfileSkeleton() {
  return (
    <div className="min-h-screen">
      <div className="bg-primary py-12">
        <div className="max-w-6xl mx-auto px-4 md:px-8">
          <div className="flex items-center gap-4">
            <Skeleton className="h-28 w-28 rounded-full bg-white/20" />
            <div className="space-y-2">
              <Skeleton className="h-10 w-48 bg-white/20" />
              <Skeleton className="h-6 w-64 bg-white/20" />
            </div>
          </div>
        </div>
      </div>
      <div className="max-w-6xl mx-auto px-4 md:px-8 py-8 -mt-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-24 rounded-lg" />
          ))}
        </div>
      </div>
    </div>
  );
}
