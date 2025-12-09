import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { WorkoutCard } from "@/components/workout-card";
import { EmptyState } from "@/components/empty-state";
import { useAuth } from "@/hooks/useAuth";
import { Search, Dumbbell, Filter, Star } from "lucide-react";
import type { Workout, UserWorkoutPlan } from "@shared/schema";

const categories = ["All", "Strength", "Cardio", "HIIT", "Flexibility"];
const difficulties = ["All", "Beginner", "Intermediate", "Advanced"];

export default function WorkoutsPage() {
  const { isAuthenticated } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedDifficulty, setSelectedDifficulty] = useState("All");

  const { data: workouts = [], isLoading } = useQuery<Workout[]>({
    queryKey: ["/api/workouts"],
  });

  const { data: assignedPlans = [] } = useQuery<UserWorkoutPlan[]>({
    queryKey: ["/api/user-workout-plans"],
    enabled: isAuthenticated,
  });

  const assignedWorkouts = useMemo(() => {
    return assignedPlans
      .filter((plan) => plan.active)
      .map((plan) => ({
        ...plan,
        workout: workouts.find((w) => w.id === plan.workoutId),
      }))
      .filter((plan) => plan.workout);
  }, [assignedPlans, workouts]);

  const filteredWorkouts = useMemo(() => {
    return workouts.filter((workout) => {
      const matchesSearch =
        workout.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        workout.description?.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesCategory =
        selectedCategory === "All" ||
        workout.category.toLowerCase() === selectedCategory.toLowerCase();
      
      const matchesDifficulty =
        selectedDifficulty === "All" ||
        workout.difficulty.toLowerCase() === selectedDifficulty.toLowerCase();
      
      return matchesSearch && matchesCategory && matchesDifficulty;
    });
  }, [workouts, searchQuery, selectedCategory, selectedDifficulty]);

  return (
    <div className="min-h-screen" data-testid="page-workouts">
      <div className="bg-primary">
        <div className="max-w-6xl mx-auto px-4 md:px-8 py-12">
          <h1 className="text-4xl md:text-5xl font-extrabold text-accent mb-2">Workouts</h1>
          <p className="text-white/70 text-lg">
            {filteredWorkouts.length} workout{filteredWorkouts.length !== 1 ? "s" : ""} available
          </p>
        </div>
      </div>

      <div className="sticky top-0 z-10 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b">
        <div className="max-w-6xl mx-auto px-4 md:px-8 py-4 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" aria-hidden="true" />
              <Input
                type="search"
                placeholder="Search workouts..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 border-primary/30 focus:border-primary"
                data-testid="input-search-workouts"
                aria-label="Search workouts"
              />
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2 overflow-x-auto pb-1 -mx-4 px-4 md:mx-0 md:px-0" role="group" aria-label="Filter by category">
              {categories.map((category) => (
                <Button
                  key={category}
                  variant={selectedCategory === category ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedCategory(category)}
                  className={`shrink-0 ${selectedCategory === category ? 'bg-primary text-white font-bold' : 'border-primary/30 text-primary hover:bg-primary/10'}`}
                  data-testid={`button-category-${category.toLowerCase()}`}
                  aria-pressed={selectedCategory === category}
                >
                  {category}
                </Button>
              ))}
            </div>
            <div className="flex items-center gap-2 overflow-x-auto pb-1 -mx-4 px-4 md:mx-0 md:px-0" role="group" aria-label="Filter by difficulty">
              <span className="text-sm text-muted-foreground shrink-0 flex items-center gap-1">
                <Filter className="h-4 w-4" aria-hidden="true" />
                Difficulty:
              </span>
              {difficulties.map((difficulty) => (
                <Badge
                  key={difficulty}
                  variant={selectedDifficulty === difficulty ? "default" : "outline"}
                  className={`cursor-pointer shrink-0 ${selectedDifficulty === difficulty ? 'bg-accent text-primary font-bold' : 'border-primary/30 text-primary'}`}
                  onClick={() => setSelectedDifficulty(difficulty)}
                  data-testid={`badge-difficulty-${difficulty.toLowerCase()}`}
                  role="button"
                  tabIndex={0}
                  aria-pressed={selectedDifficulty === difficulty}
                  onKeyDown={(e) => e.key === 'Enter' && setSelectedDifficulty(difficulty)}
                >
                  {difficulty}
                </Badge>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 md:px-8 py-8 space-y-8">
        {isAuthenticated && assignedWorkouts.length > 0 && (
          <Card className="border-accent/30 bg-accent/5">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-2 text-primary">
                <Star className="h-5 w-5 text-accent fill-accent" aria-hidden="true" />
                Your Assigned Workouts
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {assignedWorkouts.map((plan) => (
                  <div key={plan.id} className="relative" data-testid={`assigned-workout-${plan.id}`}>
                    {plan.scheduledDay && (
                      <Badge className="absolute -top-2 -right-2 z-10 bg-primary text-white">
                        {plan.scheduledDay}
                      </Badge>
                    )}
                    <WorkoutCard workout={plan.workout!} />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {isLoading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <WorkoutCardSkeleton key={i} />
            ))}
          </div>
        ) : filteredWorkouts.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredWorkouts.map((workout) => (
              <WorkoutCard key={workout.id} workout={workout} />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={Dumbbell}
            title="No workouts found"
            description={
              searchQuery || selectedCategory !== "All" || selectedDifficulty !== "All"
                ? "Try adjusting your filters or search query"
                : "Check back later for new workouts"
            }
            testId="empty-workouts"
          />
        )}
      </div>
    </div>
  );
}

function WorkoutCardSkeleton() {
  return (
    <div className="rounded-lg border border-primary/20 bg-card">
      <Skeleton className="aspect-video rounded-t-lg" />
      <div className="p-4 space-y-3">
        <Skeleton className="h-6 w-3/4" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-2/3" />
        <div className="flex items-center justify-between">
          <Skeleton className="h-6 w-20" />
          <Skeleton className="h-9 w-24" />
        </div>
      </div>
    </div>
  );
}
