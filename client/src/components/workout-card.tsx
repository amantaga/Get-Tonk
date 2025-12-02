import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Clock, Dumbbell, ChevronRight, Flame } from "lucide-react";
import { Link } from "wouter";
import type { Workout } from "@shared/schema";

interface WorkoutCardProps {
  workout: Workout;
}

const difficultyColors: Record<string, string> = {
  beginner: "bg-chart-2/20 text-chart-2",
  intermediate: "bg-chart-4/20 text-chart-4",
  advanced: "bg-chart-5/20 text-chart-5",
};

const categoryIcons: Record<string, typeof Dumbbell> = {
  strength: Dumbbell,
  cardio: Flame,
  flexibility: Flame,
  hiit: Flame,
};

export function WorkoutCard({ workout }: WorkoutCardProps) {
  const Icon = categoryIcons[workout.category.toLowerCase()] || Dumbbell;

  return (
    <Card
      className="group overflow-visible hover-elevate active-elevate-2 transition-all duration-200"
      data-testid={`card-workout-${workout.id}`}
    >
      <div className="relative aspect-video overflow-hidden rounded-t-lg bg-gradient-to-br from-primary/20 to-primary/5">
        <div className="absolute inset-0 flex items-center justify-center">
          <Icon className="h-16 w-16 text-primary/40" />
        </div>
        <div className="absolute top-3 left-3">
          <Badge
            className={`${difficultyColors[workout.difficulty.toLowerCase()] || ""} border-0`}
            data-testid={`badge-difficulty-${workout.id}`}
          >
            {workout.difficulty}
          </Badge>
        </div>
        <div className="absolute top-3 right-3">
          <Badge variant="secondary" className="gap-1">
            <Clock className="h-3 w-3" />
            {workout.duration} min
          </Badge>
        </div>
      </div>
      <div className="p-4 space-y-3">
        <div>
          <h3 className="font-semibold text-lg leading-tight" data-testid={`text-workout-name-${workout.id}`}>
            {workout.name}
          </h3>
          <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
            {workout.description}
          </p>
        </div>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Badge variant="outline" className="text-xs">
              {workout.category}
            </Badge>
          </div>
          <Link href={`/workouts/${workout.id}`}>
            <Button size="sm" className="gap-1" data-testid={`button-start-workout-${workout.id}`}>
              Start
              <ChevronRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>
    </Card>
  );
}
