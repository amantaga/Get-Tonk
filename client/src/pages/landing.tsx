import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dumbbell, TrendingUp, Utensils, Users } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      <header className="flex items-center justify-between p-6 max-w-7xl mx-auto">
        <div className="flex items-center gap-2">
          <Dumbbell className="h-8 w-8 text-primary" />
          <span className="text-2xl font-bold tracking-tight">FitTrack Pro</span>
        </div>
        <Button asChild data-testid="button-login">
          <a href="/api/login">Sign In with Google</a>
        </Button>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-16">
        <section className="text-center mb-20">
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6">
            Transform Your
            <span className="text-primary block">Fitness Journey</span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
            Track workouts, monitor progress, and reach your goals with FitTrack Pro. 
            Your personal fitness companion designed to help you succeed.
          </p>
          <Button size="lg" asChild className="text-lg px-8 py-6" data-testid="button-get-started">
            <a href="/api/login">Get Started Free</a>
          </Button>
        </section>

        <section className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-20">
          <Card className="hover-elevate">
            <CardContent className="pt-6">
              <Dumbbell className="h-12 w-12 text-primary mb-4" />
              <h3 className="text-xl font-bold mb-2">Track Workouts</h3>
              <p className="text-muted-foreground">
                Log weights, reps, and sets for every exercise. See your strength gains over time.
              </p>
            </CardContent>
          </Card>

          <Card className="hover-elevate">
            <CardContent className="pt-6">
              <TrendingUp className="h-12 w-12 text-primary mb-4" />
              <h3 className="text-xl font-bold mb-2">Monitor Progress</h3>
              <p className="text-muted-foreground">
                Track body measurements, weight, and progress photos to visualize your transformation.
              </p>
            </CardContent>
          </Card>

          <Card className="hover-elevate">
            <CardContent className="pt-6">
              <Utensils className="h-12 w-12 text-primary mb-4" />
              <h3 className="text-xl font-bold mb-2">Meal Planning</h3>
              <p className="text-muted-foreground">
                Create custom meal plans with macro tracking to fuel your fitness goals.
              </p>
            </CardContent>
          </Card>

          <Card className="hover-elevate">
            <CardContent className="pt-6">
              <Users className="h-12 w-12 text-primary mb-4" />
              <h3 className="text-xl font-bold mb-2">Trainer Support</h3>
              <p className="text-muted-foreground">
                Connect with trainers who can view your progress and guide your journey.
              </p>
            </CardContent>
          </Card>
        </section>

        <section className="text-center bg-card rounded-xl p-12 border">
          <h2 className="text-3xl font-bold mb-4">Ready to Start?</h2>
          <p className="text-muted-foreground mb-6 max-w-xl mx-auto">
            Join thousands of users who are transforming their bodies with FitTrack Pro.
            Sign up for free and start your fitness journey today.
          </p>
          <Button size="lg" asChild data-testid="button-sign-up">
            <a href="/api/login">Create Free Account</a>
          </Button>
        </section>
      </main>

      <footer className="border-t mt-20 py-8 text-center text-muted-foreground">
        <p>&copy; 2024 FitTrack Pro. All rights reserved.</p>
      </footer>
    </div>
  );
}
