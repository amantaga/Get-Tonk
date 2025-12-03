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
  beginner: "bg-accent text-primary",
  intermediate: "bg-primary/80 text-white",
  advanced: "bg-destructive/80 text-white",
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
      className="group overflow-visible hover-elevate active-elevate-2 transition-all duration-200 border-primary/20"
      data-testid={`card-workout-${workout.id}`}
    >
      <div className="relative aspect-video overflow-hidden rounded-t-lg bg-gradient-to-br from-primary to-primary/70">
        <div className="absolute inset-0 flex items-center justify-center">
          <Icon className="h-16 w-16 text-white/30" />
        </div>
        <div className="absolute top-3 left-3">
          <Badge
            className={`${difficultyColors[workout.difficulty.toLowerCase()] || "bg-accent text-primary"} border-0`}
            data-testid={`badge-difficulty-${workout.id}`}
          >
            {workout.difficulty}
          </Badge>
        </div>
        <div className="absolute top-3 right-3">
          <Badge variant="secondary" className="gap-1 bg-white/20 text-white border-0">
            <Clock className="h-3 w-3" />
            {workout.duration} min
          </Badge>
        </div>
      </div>
      <div className="p-4 space-y-3">
        <div>
          <h3 className="font-bold text-lg leading-tight text-primary" data-testid={`text-workout-name-${workout.id}`}>
            {workout.name}
          </h3>
          <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
            {workout.description}
          </p>
        </div>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Badge className="text-xs bg-primary/10 text-primary border-0 font-semibold">
              {workout.category}
            </Badge>
          </div>
          <Link href={`/workouts/${workout.id}`}>
            <Button size="sm" className="gap-1 bg-accent text-primary hover:bg-accent/90 font-bold" data-testid={`button-start-workout-${workout.id}`}>
              Start
              <ChevronRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>
    </Card>
  );
}
