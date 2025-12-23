import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { Loader2 } from "lucide-react";

export default function StressLogForm() {
  const [stressLevel, setStressLevel] = useState(5);
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const logStressMutation = trpc.stress.log.useMutation();
  const todayQuery = trpc.stress.today.useQuery();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      await logStressMutation.mutateAsync({
        stressLevel,
        notes: notes || undefined,
      });

      toast.success("Stress level logged successfully!");
      setStressLevel(5);
      setNotes("");
      todayQuery.refetch();
    } catch (error) {
      toast.error("Failed to log stress level. Please try again.");
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const hasLoggedToday = !!todayQuery.data;

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>How are you feeling today?</CardTitle>
        <CardDescription>
          Log your current stress level to get personalized recommendations
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Stress Level Slider */}
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <label className="text-sm font-medium text-foreground">
                Stress Level: <span className="text-lg font-bold text-primary">{stressLevel}</span>
              </label>
              <span className="text-xs text-muted-foreground">
                {stressLevel <= 3 && "Calm"}
                {stressLevel > 3 && stressLevel <= 5 && "Moderate"}
                {stressLevel > 5 && stressLevel <= 7 && "Elevated"}
                {stressLevel > 7 && "High"}
              </span>
            </div>

            {/* Visual Slider */}
            <div className="flex gap-2 items-center">
              <span className="text-xs text-muted-foreground">1</span>
              <input
                type="range"
                min="1"
                max="10"
                value={stressLevel}
                onChange={(e) => setStressLevel(parseInt(e.target.value))}
                className="flex-1 h-2 bg-accent rounded-lg appearance-none cursor-pointer accent-primary"
                disabled={isSubmitting}
              />
              <span className="text-xs text-muted-foreground">10</span>
            </div>

            {/* Visual Indicators */}
            <div className="flex justify-between text-xs text-muted-foreground mt-2">
              <span>Very Calm</span>
              <span>Very Stressed</span>
            </div>
          </div>

          {/* Notes Section */}
          <div className="space-y-2">
            <label htmlFor="notes" className="text-sm font-medium text-foreground">
              Notes (optional)
            </label>
            <Textarea
              id="notes"
              placeholder="What's on your mind? Any triggers or positive moments?"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              disabled={isSubmitting}
              className="min-h-24 resize-none"
            />
          </div>

          {/* Status Message */}
          {hasLoggedToday && (
            <div className="p-3 bg-secondary/10 border border-secondary/30 rounded-lg">
              <p className="text-sm text-secondary-foreground">
                ✓ You've already logged your stress today. You can update it below.
              </p>
            </div>
          )}

          {/* Submit Button */}
          <Button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Logging...
              </>
            ) : (
              "Log Stress Level"
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
