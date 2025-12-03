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
    <Card className="p-4 border-primary/20 bg-card shadow-sm" data-testid={testId}>
      <div className="flex items-center justify-between gap-3">
        <div className="space-y-1">
          <p className="text-xs uppercase tracking-wide text-primary/70 font-semibold">
            {label}
          </p>
          <p className="text-2xl font-extrabold tabular-nums text-primary" data-testid={`${testId}-value`}>
            {value}
          </p>
          {trend && (
            <p
              className={`text-xs font-semibold ${
                trend.positive ? "text-primary" : "text-destructive"
              }`}
            >
              {trend.positive ? "+" : ""}{trend.value}% from last week
            </p>
          )}
        </div>
        {Icon && (
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-accent">
            <Icon className="h-6 w-6 text-primary" />
          </div>
        )}
      </div>
    </Card>
  );
}
