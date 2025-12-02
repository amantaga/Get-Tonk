import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { UtensilsCrossed, Flame, Beef, Wheat, Droplets } from "lucide-react";
import type { MealPlan } from "@shared/schema";

interface MealPlanCardProps {
  mealPlan: MealPlan;
  onSelect?: () => void;
  onDeselect?: () => void;
}

export function MealPlanCard({ mealPlan, onSelect, onDeselect }: MealPlanCardProps) {
  return (
    <Card
      className={`p-4 transition-all ${
        mealPlan.active ? "ring-2 ring-primary" : ""
      }`}
      data-testid={`card-meal-plan-${mealPlan.id}`}
    >
      <div className="flex items-start gap-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-primary/10">
          <UtensilsCrossed className="h-6 w-6 text-primary" />
        </div>
        <div className="flex-1 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-semibold" data-testid={`text-meal-plan-name-${mealPlan.id}`}>
              {mealPlan.name}
            </h3>
            {mealPlan.active && (
              <Badge variant="default" className="text-xs">
                Active
              </Badge>
            )}
          </div>
          {mealPlan.description && (
            <p className="text-sm text-muted-foreground">{mealPlan.description}</p>
          )}
          <div className="flex flex-wrap gap-3">
            {mealPlan.calories && (
              <div className="flex items-center gap-1.5 text-sm">
                <Flame className="h-4 w-4 text-chart-4" />
                <span className="font-medium">{mealPlan.calories}</span>
                <span className="text-muted-foreground">cal</span>
              </div>
            )}
            {mealPlan.protein && (
              <div className="flex items-center gap-1.5 text-sm">
                <Beef className="h-4 w-4 text-chart-5" />
                <span className="font-medium">{mealPlan.protein}g</span>
                <span className="text-muted-foreground">protein</span>
              </div>
            )}
            {mealPlan.carbs && (
              <div className="flex items-center gap-1.5 text-sm">
                <Wheat className="h-4 w-4 text-chart-4" />
                <span className="font-medium">{mealPlan.carbs}g</span>
                <span className="text-muted-foreground">carbs</span>
              </div>
            )}
            {mealPlan.fat && (
              <div className="flex items-center gap-1.5 text-sm">
                <Droplets className="h-4 w-4 text-chart-2" />
                <span className="font-medium">{mealPlan.fat}g</span>
                <span className="text-muted-foreground">fat</span>
              </div>
            )}
          </div>
        </div>
      </div>
      <div className="mt-4 flex justify-end">
        {mealPlan.active ? (
          onDeselect && (
            <Button
              variant="outline"
              size="sm"
              onClick={onDeselect}
              data-testid={`button-deselect-meal-plan-${mealPlan.id}`}
            >
              Deactivate
            </Button>
          )
        ) : (
          onSelect && (
            <Button
              size="sm"
              onClick={onSelect}
              data-testid={`button-select-meal-plan-${mealPlan.id}`}
            >
              Activate Plan
            </Button>
          )
        )}
      </div>
    </Card>
  );
}
