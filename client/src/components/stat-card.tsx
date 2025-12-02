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
    <Card className="p-4" data-testid={testId}>
      <div className="flex items-center justify-between gap-3">
        <div className="space-y-1">
          <p className="text-xs uppercase tracking-wide text-muted-foreground font-medium">
            {label}
          </p>
          <p className="text-2xl font-bold tabular-nums" data-testid={`${testId}-value`}>
            {value}
          </p>
          {trend && (
            <p
              className={`text-xs font-medium ${
                trend.positive ? "text-primary" : "text-destructive"
              }`}
            >
              {trend.positive ? "+" : ""}{trend.value}% from last week
            </p>
          )}
        </div>
        {Icon && (
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
            <Icon className="h-6 w-6 text-primary" />
          </div>
        )}
      </div>
    </Card>
  );
}
