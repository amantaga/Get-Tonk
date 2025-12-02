import { type ChangeEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Minus, Plus } from "lucide-react";

interface NumberInputProps {
  value: number | string;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  label?: string;
  unit?: string;
  testId?: string;
}

export function NumberInput({
  value,
  onChange,
  min = 0,
  max = 9999,
  step = 1,
  label,
  unit,
  testId,
}: NumberInputProps) {
  const numValue = typeof value === "string" ? parseFloat(value) || 0 : value;

  const handleDecrement = () => {
    const newValue = Math.max(min, numValue - step);
    onChange(newValue);
  };

  const handleIncrement = () => {
    const newValue = Math.min(max, numValue + step);
    onChange(newValue);
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    if (!isNaN(val)) {
      onChange(Math.min(max, Math.max(min, val)));
    } else if (e.target.value === "") {
      onChange(0);
    }
  };

  return (
    <div className="space-y-1.5">
      {label && (
        <label className="text-xs uppercase tracking-wide text-muted-foreground font-medium">
          {label}
        </label>
      )}
      <div className="flex items-center gap-1">
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={handleDecrement}
          disabled={numValue <= min}
          className="h-12 w-12 shrink-0"
          data-testid={`${testId}-decrement`}
        >
          <Minus className="h-4 w-4" />
        </Button>
        <div className="relative flex-1">
          <Input
            type="number"
            value={numValue}
            onChange={handleChange}
            className="h-12 text-center text-lg font-semibold tabular-nums pr-10"
            min={min}
            max={max}
            step={step}
            data-testid={testId}
          />
          {unit && (
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
              {unit}
            </span>
          )}
        </div>
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={handleIncrement}
          disabled={numValue >= max}
          className="h-12 w-12 shrink-0"
          data-testid={`${testId}-increment`}
        >
          <Plus className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
