import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { StatCard } from "@/components/stat-card";
import { EmptyState } from "@/components/empty-state";
import {
  Dumbbell,
  Calendar,
  Flame,
  TrendingUp,
  Clock,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import { Link } from "wouter";
import type { Workout, WorkoutSession } from "@shared/schema";

export default function ProgressPage() {
  const { data: sessions = [], isLoading: sessionsLoading } = useQuery<WorkoutSession[]>({
    queryKey: ["/api/sessions"],
  });

  const { data: workouts = [] } = useQuery<Workout[]>({
    queryKey: ["/api/workouts"],
  });

  const completedSessions = sessions.filter((s) => s.status === "completed");
  const thisWeekSessions = completedSessions.filter((s) => {
    const sessionDate = new Date(s.startedAt);
    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    return sessionDate >= weekAgo;
  });

  const totalMinutes = completedSessions.reduce((acc, session) => {
    const workout = workouts.find((w) => w.id === session.workoutId);
    return acc + (workout?.duration || 0);
  }, 0);

  const getWorkoutName = (workoutId: string) => {
    const workout = workouts.find((w) => w.id === workoutId);
    return workout?.name || "Unknown Workout";
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
    });
  };

  const formatDuration = (startedAt: string, completedAt: string | null) => {
    if (!completedAt) return "--";
    const start = new Date(startedAt);
    const end = new Date(completedAt);
    const minutes = Math.round((end.getTime() - start.getTime()) / 60000);
    return `${minutes} min`;
  };

  return (
    <div className="min-h-screen" data-testid="page-progress">
      <div className="bg-primary">
        <div className="max-w-4xl mx-auto px-4 md:px-8 py-12">
          <h1 className="text-4xl md:text-5xl font-extrabold text-accent mb-2">Progress</h1>
          <p className="text-white/70 text-lg">Track your fitness journey</p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 md:px-8 py-8 space-y-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 -mt-8">
          <StatCard
            label="This Week"
            value={thisWeekSessions.length}
            icon={Calendar}
            trend={thisWeekSessions.length > 0 ? { value: 15, positive: true } : undefined}
            testId="stat-this-week"
          />
          <StatCard
            label="Total Workouts"
            value={completedSessions.length}
            icon={Dumbbell}
            testId="stat-total-workouts"
          />
          <StatCard
            label="Total Minutes"
            value={totalMinutes}
            icon={Clock}
            testId="stat-total-minutes"
          />
          <StatCard
            label="Streak"
            value="7 days"
            icon={Flame}
            testId="stat-streak"
          />
        </div>

        <Card className="border-primary/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" aria-hidden="true" />
              Workout History
            </CardTitle>
          </CardHeader>
          <CardContent>
            {sessionsLoading ? (
              <div className="space-y-3">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Skeleton key={i} className="h-16 w-full rounded-lg" />
                ))}
              </div>
            ) : sessions.length > 0 ? (
              <div className="space-y-3">
                {sessions.map((session) => (
                  <Link key={session.id} href={`/workouts/${session.workoutId}`}>
                    <div
                      className="flex items-center gap-4 p-4 rounded-lg bg-primary/5 hover-elevate cursor-pointer"
                      data-testid={`session-${session.id}`}
                    >
                      <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary">
                        <Dumbbell className="h-6 w-6 text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="font-semibold truncate">
                            {getWorkoutName(session.workoutId)}
                          </p>
                          {session.status === "completed" ? (
                            <CheckCircle2 className="h-4 w-4 text-accent shrink-0" />
                          ) : (
                            <XCircle className="h-4 w-4 text-muted-foreground shrink-0" />
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {formatDate(session.startedAt)}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <Badge
                          variant={session.status === "completed" ? "default" : "secondary"}
                          className={session.status === "completed" ? "bg-accent text-primary" : ""}
                        >
                          {session.status === "completed" ? "Completed" : "In Progress"}
                        </Badge>
                        {session.completedAt && (
                          <p className="text-sm text-muted-foreground mt-1">
                            {formatDuration(session.startedAt, session.completedAt)}
                          </p>
                        )}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <EmptyState
                icon={Dumbbell}
                title="No workout history"
                description="Complete your first workout to see your progress here"
                action={{
                  label: "Browse Workouts",
                  onClick: () => {},
                }}
                testId="empty-history"
              />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
