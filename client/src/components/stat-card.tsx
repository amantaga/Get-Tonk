import { Card } from "@/components/ui/card";
import { LucideIcon } from "lucide-react";

interface StatCardProps {
  label: string;
  value: string | number;
  icon?: LucideIcon;
  trend?: {
    value: number;
    positive: boolean;
  };
  testId?: string;
}

export function StatCard({ label, value, icon: Icon, trend, testId }: StatCardProps) {
  return (
    <Card 
      className="p-4 border-primary/20 bg-card shadow-sm" 
      data-testid={testId}
      role="group"
      aria-label={`${label}: ${value}`}
    >
      <div className="flex items-center justify-between gap-3">
        <dl className="space-y-1">
          <dt className="text-xs uppercase tracking-wide text-primary/70 font-semibold">
            {label}
          </dt>
          <dd className="text-2xl font-extrabold tabular-nums text-primary" data-testid={`${testId}-value`}>
            {value}
          </dd>
          {trend && (
            <dd
              className={`text-xs font-semibold ${
                trend.positive ? "text-primary" : "text-destructive"
              }`}
              aria-label={`${trend.positive ? "Increased" : "Decreased"} by ${trend.value}% from last week`}
            >
              {trend.positive ? "+" : ""}{trend.value}% from last week
            </dd>
          )}
        </dl>
        {Icon && (
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-accent" aria-hidden="true">
            <Icon className="h-6 w-6 text-primary" />
          </div>
        )}
      </div>
    </Card>
  );
}
