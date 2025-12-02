import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { MealPlanCard } from "@/components/meal-plan-card";
import { EmptyState } from "@/components/empty-state";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { UtensilsCrossed, Plus, Search } from "lucide-react";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { MealPlan } from "@shared/schema";

const mealPlanFormSchema = z.object({
  name: z.string().min(1, "Name is required"),
  description: z.string().optional(),
  calories: z.coerce.number().min(0).optional(),
  protein: z.coerce.number().min(0).optional(),
  carbs: z.coerce.number().min(0).optional(),
  fat: z.coerce.number().min(0).optional(),
});

type MealPlanFormData = z.infer<typeof mealPlanFormSchema>;

export default function MealsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);

  const { data: mealPlans = [], isLoading } = useQuery<MealPlan[]>({
    queryKey: ["/api/meal-plans"],
  });

  const form = useForm<MealPlanFormData>({
    resolver: zodResolver(mealPlanFormSchema),
    defaultValues: {
      name: "",
      description: "",
      calories: "" as unknown as number,
      protein: "" as unknown as number,
      carbs: "" as unknown as number,
      fat: "" as unknown as number,
    },
  });

  const createMealPlanMutation = useMutation({
    mutationFn: async (data: MealPlanFormData) => {
      await apiRequest("POST", "/api/meal-plans", {
        ...data,
        userId: "default-user",
        active: false,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/meal-plans"] });
      setIsCreateDialogOpen(false);
      form.reset();
    },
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

  const filteredMealPlans = mealPlans.filter(
    (plan) =>
      plan.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      plan.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const activePlan = mealPlans.find((plan) => plan.active);

  const onSubmit = (data: MealPlanFormData) => {
    createMealPlanMutation.mutate(data);
  };

  return (
    <div className="min-h-screen" data-testid="page-meals">
      <div className="sticky top-0 z-10 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b">
        <div className="max-w-4xl mx-auto px-4 md:px-8 py-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold">Meal Plans</h1>
              <p className="text-muted-foreground">
                Manage your nutrition and diet goals
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div className="relative flex-1 md:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Search meal plans..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                  data-testid="input-search-meals"
                />
              </div>
              <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="gap-2 shrink-0" data-testid="button-create-meal-plan">
                    <Plus className="h-4 w-4" />
                    New Plan
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Create Meal Plan</DialogTitle>
                  </DialogHeader>
                  <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                      <FormField
                        control={form.control}
                        name="name"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Plan Name</FormLabel>
                            <FormControl>
                              <Input
                                placeholder="e.g., High Protein Diet"
                                {...field}
                                data-testid="input-meal-plan-name"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="description"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Description</FormLabel>
                            <FormControl>
                              <Textarea
                                placeholder="Describe your meal plan..."
                                {...field}
                                data-testid="input-meal-plan-description"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name="calories"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Daily Calories</FormLabel>
                              <FormControl>
                                <Input
                                  type="number"
                                  placeholder="2000"
                                  {...field}
                                  data-testid="input-meal-plan-calories"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="protein"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Protein (g)</FormLabel>
                              <FormControl>
                                <Input
                                  type="number"
                                  placeholder="150"
                                  {...field}
                                  data-testid="input-meal-plan-protein"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="carbs"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Carbs (g)</FormLabel>
                              <FormControl>
                                <Input
                                  type="number"
                                  placeholder="200"
                                  {...field}
                                  data-testid="input-meal-plan-carbs"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="fat"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Fat (g)</FormLabel>
                              <FormControl>
                                <Input
                                  type="number"
                                  placeholder="65"
                                  {...field}
                                  data-testid="input-meal-plan-fat"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      <div className="flex justify-end gap-3">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => setIsCreateDialogOpen(false)}
                        >
                          Cancel
                        </Button>
                        <Button
                          type="submit"
                          disabled={createMealPlanMutation.isPending}
                          data-testid="button-submit-meal-plan"
                        >
                          {createMealPlanMutation.isPending ? "Creating..." : "Create Plan"}
                        </Button>
                      </div>
                    </form>
                  </Form>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 md:px-8 py-8">
        {activePlan && (
          <Card className="mb-8 border-primary/50 bg-primary/5">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg flex items-center gap-2">
                <UtensilsCrossed className="h-5 w-5 text-primary" />
                Active Plan
              </CardTitle>
            </CardHeader>
            <CardContent>
              <MealPlanCard
                mealPlan={activePlan}
                onDeselect={() => deactivateMealPlanMutation.mutate(activePlan.id)}
              />
            </CardContent>
          </Card>
        )}

        <div className="space-y-6">
          <h2 className="text-xl font-semibold">
            {activePlan ? "Other Plans" : "All Plans"}
          </h2>

          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-40 w-full rounded-lg" />
              ))}
            </div>
          ) : filteredMealPlans.filter((p) => !p.active).length > 0 ? (
            <div className="space-y-4">
              {filteredMealPlans
                .filter((plan) => !plan.active)
                .map((plan) => (
                  <MealPlanCard
                    key={plan.id}
                    mealPlan={plan}
                    onSelect={() => activateMealPlanMutation.mutate(plan.id)}
                  />
                ))}
            </div>
          ) : mealPlans.length === 0 ? (
            <Card className="p-8">
              <EmptyState
                icon={UtensilsCrossed}
                title="No meal plans yet"
                description="Create your first meal plan to start tracking your nutrition"
                action={{
                  label: "Create Meal Plan",
                  onClick: () => setIsCreateDialogOpen(true),
                }}
                testId="empty-meal-plans"
              />
            </Card>
          ) : searchQuery ? (
            <EmptyState
              icon={UtensilsCrossed}
              title="No results found"
              description="Try adjusting your search query"
              testId="empty-search-results"
            />
          ) : null}
        </div>
      </div>
    </div>
  );
}
