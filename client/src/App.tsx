import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger, SidebarInset } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { ThemeToggle } from "@/components/theme-toggle";
import { useAuth } from "@/hooks/useAuth";
import { Skeleton } from "@/components/ui/skeleton";
import LandingPage from "@/pages/landing";
import ProfilePage from "@/pages/profile";
import WorkoutsPage from "@/pages/workouts";
import WorkoutDetailPage from "@/pages/workout-detail";
import MealsPage from "@/pages/meals";
import ProgressPage from "@/pages/progress";
import AdminPage from "@/pages/admin";
import AdminWorkoutBuilderPage from "@/pages/admin-workout-builder";
import NotFound from "@/pages/not-found";

function AuthenticatedRouter() {
  return (
    <Switch>
      <Route path="/" component={ProfilePage} />
      <Route path="/workouts" component={WorkoutsPage} />
      <Route path="/workouts/:id" component={WorkoutDetailPage} />
      <Route path="/meals" component={MealsPage} />
      <Route path="/progress" component={ProgressPage} />
      <Route path="/admin" component={AdminPage} />
      <Route path="/admin/workout-builder" component={AdminWorkoutBuilderPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function UnauthenticatedRouter() {
  return (
    <Switch>
      <Route path="/" component={LandingPage} />
      <Route path="/workouts" component={WorkoutsPage} />
      <Route path="/workouts/:id" component={WorkoutDetailPage} />
      <Route component={LandingPage} />
    </Switch>
  );
}

function AuthenticatedApp() {
  const style = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3.5rem",
  };

  return (
    <SidebarProvider style={style as React.CSSProperties}>
      <div className="flex min-h-screen w-full">
        <AppSidebar />
        <SidebarInset className="flex flex-col flex-1">
          <header className="sticky top-0 z-50 flex h-14 items-center justify-between gap-4 border-b border-primary/20 bg-primary px-4">
            <SidebarTrigger data-testid="button-sidebar-toggle" aria-label="Toggle sidebar navigation" className="text-white hover:bg-white/10 hover:text-accent" />
            <ThemeToggle />
          </header>
          <main className="flex-1 overflow-auto">
            <AuthenticatedRouter />
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}

function AppContent() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="space-y-4">
          <Skeleton className="h-12 w-48" />
          <Skeleton className="h-4 w-32" />
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <UnauthenticatedRouter />;
  }

  return <AuthenticatedApp />;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AppContent />
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
