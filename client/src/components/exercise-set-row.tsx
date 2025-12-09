import { Checkbox } from "@/components/ui/checkbox";
import { NumberInput } from "./number-input";

interface ExerciseSetRowProps {
  setNumber: number;
  weight: number;
  reps: number;
  completed: boolean;
  previousWeight?: number;
  previousReps?: number;
  onWeightChange: (value: number) => void;
  onRepsChange: (value: number) => void;
  onCompletedChange: (completed: boolean) => void;
  testId?: string;
}

export function ExerciseSetRow({
  setNumber,
  weight,
  reps,
  completed,
  previousWeight,
  previousReps,
  onWeightChange,
  onRepsChange,
  onCompletedChange,
  testId,
}: ExerciseSetRowProps) {
  return (
    <div
      className={`flex items-center gap-2 sm:gap-3 p-3 sm:p-4 rounded-lg border transition-colors ${
        completed ? "bg-primary/5 border-primary/20" : "bg-card"
      }`}
      data-testid={testId}
    >
      <div className="flex h-8 w-8 sm:h-8 sm:w-8 shrink-0 items-center justify-center rounded-full bg-muted text-sm font-semibold">
        {setNumber}
      </div>
      
      <div className="flex-1 grid grid-cols-2 gap-3">
        <div className="space-y-1">
          <NumberInput
            value={weight}
            onChange={onWeightChange}
            min={0}
            max={1000}
            step={2.5}
            label="Weight"
            unit="lbs"
            testId={`${testId}-weight`}
          />
          {previousWeight !== undefined && (
            <p className="text-xs text-muted-foreground text-center">
              Previous: {previousWeight} lbs
            </p>
          )}
        </div>
        
        <div className="space-y-1">
          <NumberInput
            value={reps}
            onChange={onRepsChange}
            min={0}
            max={100}
            step={1}
            label="Reps"
            testId={`${testId}-reps`}
          />
          {previousReps !== undefined && (
            <p className="text-xs text-muted-foreground text-center">
              Previous: {previousReps}
            </p>
          )}
        </div>
      </div>
      
      <div className="flex flex-col items-center gap-1 shrink-0">
        <Checkbox
          checked={completed}
          onCheckedChange={onCompletedChange}
          className="h-7 w-7 sm:h-6 sm:w-6"
          data-testid={`${testId}-complete`}
        />
        <span className="text-xs text-muted-foreground">Done</span>
      </div>
    </div>
  );
}
