import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Play, Pause, X, Check } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

interface ExercisePlayerProps {
  resource: {
    id: number;
    title: string;
    description: string;
    type: string;
    category: string;
    duration: number;
  };
  isOpen: boolean;
  onClose: () => void;
}

export function ExercisePlayer({ resource, isOpen, onClose }: ExercisePlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(resource.duration);
  const [sessionId, setSessionId] = useState<number | null>(null);
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  const [reliefRating, setReliefRating] = useState<number | undefined>(undefined);
  const [feedbackNote, setFeedbackNote] = useState("");

  const startSessionMutation = trpc.sessions.start.useMutation();
  const endSessionMutation = trpc.sessions.end.useMutation();
  const submitFeedbackMutation = trpc.feedback.submit.useMutation();

  // Start session when modal opens
  useEffect(() => {
    if (isOpen && !sessionId) {
      startSessionMutation.mutate(
        { resourceId: resource.id },
        {
          onSuccess: (session) => {
            setSessionId(session.id);
            setIsPlaying(true);
            toast.success("Exercise session started!");
          },
          onError: () => {
            toast.error("Failed to start session");
          },
        }
      );
    }
  }, [isOpen]);

  // Timer effect
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying && timeRemaining > 0) {
      interval = setInterval(() => {
        setTimeRemaining((prev) => {
          if (prev <= 1) {
            setIsPlaying(false);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isPlaying, timeRemaining]);

  const handlePauseResume = () => {
    setIsPlaying(!isPlaying);
  };

  const handleFinish = () => {
    if (sessionId) {
      endSessionMutation.mutate(
        { sessionId, completed: timeRemaining === 0 },
        {
          onSuccess: () => {
            setShowFeedback(true);
            toast.success("Exercise completed!");
          },
          onError: () => {
            toast.error("Failed to end session");
          },
        }
      );
    }
  };

  const handleExit = () => {
    if (isPlaying || timeRemaining > 0) {
      setShowExitConfirm(true);
    } else {
      onClose();
    }
  };

  const handleConfirmExit = () => {
    if (sessionId) {
      endSessionMutation.mutate(
        { sessionId, completed: false },
        {
          onSuccess: () => {
            setShowExitConfirm(false);
            onClose();
            toast.info("Session ended early");
          },
          onError: () => {
            toast.error("Failed to end session");
          },
        }
      );
    }
  };

  const handleSubmitFeedback = () => {
    if (sessionId) {
      submitFeedbackMutation.mutate(
        {
          sessionId,
          reliefRating: reliefRating || undefined,
          feedbackNote,
        },
        {
          onSuccess: () => {
            toast.success("Feedback submitted!");
            setShowFeedback(false);
            onClose();
          },
          onError: () => {
            toast.error("Failed to submit feedback");
          },
        }
      );
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const progress = ((resource.duration - timeRemaining) / resource.duration) * 100;

  return (
    <>
      <Dialog open={isOpen && !showFeedback} onOpenChange={(open) => !open && handleExit()}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{resource.title}</DialogTitle>
          </DialogHeader>

          <div className="space-y-6">
            {/* Exercise Info */}
            <div className="bg-slate-50 dark:bg-slate-900 p-4 rounded-lg">
              <p className="text-sm text-slate-600 dark:text-slate-400 mb-2">
                <span className="font-semibold">{resource.category}</span> • {resource.type}
              </p>
              <p className="text-sm text-slate-700 dark:text-slate-300">{resource.description}</p>
            </div>

            {/* Timer */}
            <div className="flex flex-col items-center space-y-4">
              <div className="relative w-32 h-32 flex items-center justify-center">
                <svg className="absolute w-full h-full -rotate-90" viewBox="0 0 120 120">
                  <circle
                    cx="60"
                    cy="60"
                    r="54"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    className="text-slate-200 dark:text-slate-700"
                  />
                  <circle
                    cx="60"
                    cy="60"
                    r="54"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeDasharray={`${(progress / 100) * 339.29} 339.29`}
                    className="text-blue-500 transition-all duration-300"
                  />
                </svg>
                <div className="text-center">
                  <div className="text-3xl font-bold text-slate-900 dark:text-white">
                    {formatTime(timeRemaining)}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    {Math.round(progress)}%
                  </div>
                </div>
              </div>

              {/* Controls */}
              <div className="flex gap-3 w-full">
                <Button
                  onClick={handlePauseResume}
                  variant="outline"
                  className="flex-1"
                  disabled={timeRemaining === 0}
                >
                  {isPlaying ? (
                    <>
                      <Pause className="w-4 h-4 mr-2" />
                      Pause
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4 mr-2" />
                      Resume
                    </>
                  )}
                </Button>
                <Button
                  onClick={handleFinish}
                  className="flex-1 bg-green-600 hover:bg-green-700"
                >
                  <Check className="w-4 h-4 mr-2" />
                  Finish
                </Button>
              </div>

              {/* Exit Button */}
              <Button
                onClick={handleExit}
                variant="ghost"
                className="w-full text-slate-500 hover:text-slate-700"
              >
                <X className="w-4 h-4 mr-2" />
                Exit
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Exit Confirmation Dialog */}
      <AlertDialog open={showExitConfirm} onOpenChange={setShowExitConfirm}>
        <AlertDialogContent>
          <AlertDialogTitle>End Exercise?</AlertDialogTitle>
          <AlertDialogDescription>
            You are in the middle of a session. Do you want to end this exercise?
          </AlertDialogDescription>
          <div className="flex gap-3 justify-end">
            <AlertDialogCancel>Continue</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmExit} className="bg-red-600 hover:bg-red-700">
              End Exercise
            </AlertDialogAction>
          </div>
        </AlertDialogContent>
      </AlertDialog>

      {/* Feedback Dialog */}
      <Dialog open={showFeedback} onOpenChange={setShowFeedback}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>How did that feel?</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-3 block">
                How much did this exercise reduce your stress?
              </label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((rating) => (
                  <button
                    key={rating}
                    onClick={() => setReliefRating(rating as number)}
                    className={`w-10 h-10 rounded-lg font-semibold transition-colors ${
                      reliefRating === rating
                        ? "bg-blue-500 text-white"
                        : "bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-600"
                    }`}
                  >
                    {rating}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2 block">
                Notes (optional)
              </label>
              <textarea
                value={feedbackNote}
                onChange={(e) => setFeedbackNote(e.target.value)}
                placeholder="What did you feel or notice?"
                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-500 dark:placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows={3}
              />
            </div>

            <div className="flex gap-3">
              <Button
                onClick={() => setShowFeedback(false)}
                variant="outline"
                className="flex-1"
              >
                Skip
              </Button>
              <Button
                onClick={handleSubmitFeedback}
                className="flex-1 bg-blue-600 hover:bg-blue-700"
                disabled={submitFeedbackMutation.isPending}
              >
                Submit
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
