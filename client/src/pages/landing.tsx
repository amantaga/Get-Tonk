import { Button } from "@/components/ui/button";
import { Dumbbell, TrendingUp, Utensils, Users, ArrowRight } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-primary">
      <header className="flex items-center justify-between p-4 sm:p-6 max-w-7xl mx-auto">
        <div className="flex items-center gap-3">
          <Dumbbell className="h-8 w-8 text-accent" aria-hidden="true" />
          <div>
            <span className="text-2xl font-bold tracking-tight text-accent">GetTonk</span>
            <span className="text-xs text-white/60 block">by AmanFit</span>
          </div>
        </div>
        <Button 
          asChild 
          variant="outline" 
          className="border-accent text-accent hover:bg-accent hover:text-primary font-semibold"
          data-testid="button-login"
        >
          <a href="/api/login">Sign In</a>
        </Button>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6">
        <section className="py-16 md:py-24 lg:py-32" aria-labelledby="hero-heading">
          <h1 id="hero-heading" className="text-4xl sm:text-5xl md:text-7xl lg:text-8xl font-extrabold tracking-tight leading-tight">
            <span className="text-accent block">Get Tonk.</span>
            <span className="text-white block mb-6 md:mb-8">No Excuses.</span>
          </h1>
          <p className="text-lg sm:text-xl md:text-2xl text-white/80 max-w-2xl mb-8 md:mb-12">
            Track workouts, monitor progress, and reach your goals. 
            Your personal fitness companion by AmanFit.
          </p>
          <Button 
            size="lg" 
            asChild 
            className="bg-accent text-primary hover:bg-accent/90 text-base sm:text-lg px-6 sm:px-8 py-5 sm:py-6 font-bold w-full sm:w-auto"
            data-testid="button-get-started"
          >
            <a href="/api/login" className="flex items-center justify-center gap-2">
              Get Started <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </a>
          </Button>
        </section>

        <section className="py-16 border-t border-white/10">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">How It Works</h2>
          <p className="text-white/60 mb-12 text-lg">Simple steps to transform your fitness journey.</p>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="group">
              <div className="text-accent text-6xl font-bold mb-4">01</div>
              <h3 className="text-xl font-bold text-white mb-3">Track Workouts</h3>
              <p className="text-white/70">
                Log weights, reps, and sets for every exercise. See your strength gains over time.
              </p>
            </div>

            <div className="group">
              <div className="text-accent text-6xl font-bold mb-4">02</div>
              <h3 className="text-xl font-bold text-white mb-3">Monitor Progress</h3>
              <p className="text-white/70">
                Track body measurements, weight, and progress photos to visualize your transformation.
              </p>
            </div>

            <div className="group">
              <div className="text-accent text-6xl font-bold mb-4">03</div>
              <h3 className="text-xl font-bold text-white mb-3">Meal Planning</h3>
              <p className="text-white/70">
                Create custom meal plans with macro tracking to fuel your fitness goals.
              </p>
            </div>

            <div className="group">
              <div className="text-accent text-6xl font-bold mb-4">04</div>
              <h3 className="text-xl font-bold text-white mb-3">Get Results</h3>
              <p className="text-white/70">
                Connect with trainers who can view your progress and guide your journey.
              </p>
            </div>
          </div>
        </section>

        <section className="py-16 md:py-24 text-center border-t border-white/10">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-accent mb-4 md:mb-6">Ready to Get Tonk?</h2>
          <p className="text-white/70 mb-8 md:mb-10 max-w-xl mx-auto text-base sm:text-lg px-4">
            Join the AmanFit community and start your transformation today.
            Sign up for free and get started now.
          </p>
          <Button 
            size="lg" 
            asChild 
            className="bg-accent text-primary hover:bg-accent/90 text-base sm:text-lg px-8 sm:px-10 py-5 sm:py-6 font-bold w-full sm:w-auto mx-4 sm:mx-0"
            data-testid="button-sign-up"
          >
            <a href="/api/login" className="flex items-center justify-center gap-2">
              Create Free Account <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </a>
          </Button>
        </section>
      </main>

      <footer className="border-t border-white/10 py-8 text-center text-white/50">
        <p>&copy; 2024 GetTonk by AmanFit. All rights reserved.</p>
      </footer>
    </div>
  );
}
