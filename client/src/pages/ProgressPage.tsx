import { useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { Loader2, TrendingDown, Flame, Award, Zap } from "lucide-react";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

export default function ProgressPage() {
  const analyticsQuery = trpc.progress.analytics.useQuery({ days: 30 });
  const streakQuery = trpc.stress.streak.useQuery();
  const historyQuery = trpc.stress.history.useQuery({ limit: 30 });
  const sessionsQuery = trpc.sessions.completed.useQuery({ limit: 100 });

  const { data, isLoading } = analyticsQuery;
  const { data: streak } = streakQuery;
  const { data: history } = historyQuery;
  const { data: sessions } = sessionsQuery;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  // Calculate stress improvement
  const recentEntries = history?.slice(0, 7) || [];
  const olderEntries = history?.slice(7, 14) || [];

  const recentAvg =
    recentEntries.length > 0
      ? Math.round(recentEntries.reduce((sum, e) => sum + e.stressLevel, 0) / recentEntries.length)
      : 0;

  const olderAvg =
    olderEntries.length > 0
      ? Math.round(olderEntries.reduce((sum, e) => sum + e.stressLevel, 0) / olderEntries.length)
      : 0;

  const improvement = olderAvg > 0 ? Math.round(((olderAvg - recentAvg) / olderAvg) * 100) : 0;

  // Process session data for charts
  const sessionsByWeek = useMemo(() => {
    if (!sessions) return [];
    
    const weekData: Record<string, number> = {};
    const now = new Date();
    
    // Initialize last 4 weeks
    for (let i = 3; i >= 0; i--) {
      const weekStart = new Date(now);
      weekStart.setDate(weekStart.getDate() - (now.getDay() + 7 * i));
      weekStart.setHours(0, 0, 0, 0);
      const weekKey = `Week ${weekStart.toLocaleDateString("en-US", { month: "short", day: "numeric" })}`;
      weekData[weekKey] = 0;
    }
    
    // Count sessions per week
    sessions.forEach((session) => {
      const sessionDate = new Date(session.createdAt);
      const weekStart = new Date(sessionDate);
      weekStart.setDate(weekStart.getDate() - sessionDate.getDay());
      weekStart.setHours(0, 0, 0, 0);
      const weekKey = `Week ${weekStart.toLocaleDateString("en-US", { month: "short", day: "numeric" })}`;
      if (weekData[weekKey] !== undefined) {
        weekData[weekKey]++;
      }
    });
    
    return Object.entries(weekData).map(([week, count]) => ({ week, count }));
  }, [sessions]);

  const COLORS = [
    "oklch(0.68 0.10 240)", // Light blue
    "oklch(0.65 0.08 150)", // Sage green
    "oklch(0.72 0.10 240)", // Light blue accent
    "oklch(0.60 0.12 240)", // Medium blue
    "oklch(0.75 0.05 150)", // Light sage
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground">Your Progress</h2>
        <p className="text-muted-foreground mt-1">
          Track your stress reduction journey and celebrate your wins
        </p>
      </div>

      {/* Main Progress Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Streak Card */}
        <Card className="border-secondary/20 bg-gradient-to-br from-secondary/5 to-transparent">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">Current Streak</CardTitle>
              <Flame className="h-6 w-6 text-orange-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold text-primary">{streak || 0}</div>
            <p className="text-sm text-muted-foreground mt-2">consecutive days logging</p>
            <div className="mt-4 pt-4 border-t border-secondary/20">
              <p className="text-xs text-muted-foreground">
                Keep it up! Every day you log brings you closer to better stress management.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Improvement Card */}
        <Card className="border-accent/20 bg-gradient-to-br from-accent/5 to-transparent">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">Improvement</CardTitle>
              <TrendingDown className="h-6 w-6 text-green-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold text-secondary">{improvement}%</div>
            <p className="text-sm text-muted-foreground mt-2">stress reduction this week</p>
            <div className="mt-4 pt-4 border-t border-accent/20">
              {improvement > 0 ? (
                <p className="text-xs text-muted-foreground">
                  Great job! Your stress levels are trending down.
                </p>
              ) : improvement === 0 ? (
                <p className="text-xs text-muted-foreground">
                  Stay consistent with your logging to see improvements.
                </p>
              ) : (
                <p className="text-xs text-muted-foreground">
                  Don't worry, small steps lead to big changes. Keep going!
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Exercises Completed Card */}
        <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-transparent">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">Exercises Done</CardTitle>
              <Award className="h-6 w-6 text-primary" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold text-primary">{data?.completedCount || 0}</div>
            <p className="text-sm text-muted-foreground mt-2">relaxation sessions completed</p>
            <div className="mt-4 pt-4 border-t border-primary/20">
              <p className="text-xs text-muted-foreground">
                Each exercise brings you closer to your wellness goals.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Session Analytics */}
      {sessionsByWeek.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              Exercise Activity
            </CardTitle>
            <CardDescription>Sessions completed per week</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={sessionsByWeek}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis
                  dataKey="week"
                  stroke="var(--muted-foreground)"
                  style={{ fontSize: "12px" }}
                />
                <YAxis
                  stroke="var(--muted-foreground)"
                  style={{ fontSize: "12px" }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--card)",
                    border: "1px solid var(--border)",
                    borderRadius: "var(--radius)",
                  }}
                  labelStyle={{ color: "var(--foreground)" }}
                />
                <Bar
                  dataKey="count"
                  fill="var(--primary)"
                  name="Sessions"
                  radius={[8, 8, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {/* Milestones Section */}
      <Card>
        <CardHeader>
          <CardTitle>Milestones</CardTitle>
          <CardDescription>Your achievements on the path to better stress management</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Milestone Items */}
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
                <span className="text-primary font-bold">✓</span>
              </div>
              <div className="flex-1">
                <p className="font-medium text-foreground">First Log</p>
                <p className="text-sm text-muted-foreground">You took the first step in tracking your stress</p>
              </div>
            </div>

            {streak && streak >= 3 && (
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-secondary/20 flex items-center justify-center">
                  <span className="text-secondary font-bold">✓</span>
                </div>
                <div className="flex-1">
                  <p className="font-medium text-foreground">3-Day Streak</p>
                  <p className="text-sm text-muted-foreground">
                    You've logged your stress for 3 consecutive days!
                  </p>
                </div>
              </div>
            )}

            {streak && streak >= 7 && (
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center">
                  <span className="text-accent font-bold">✓</span>
                </div>
                <div className="flex-1">
                  <p className="font-medium text-foreground">Week Warrior</p>
                  <p className="text-sm text-muted-foreground">
                    A full week of consistent logging. You're on fire!
                  </p>
                </div>
              </div>
            )}

            {(data?.completedCount || 0) >= 5 && (
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center">
                  <span className="text-orange-600 font-bold">✓</span>
                </div>
                <div className="flex-1">
                  <p className="font-medium text-foreground">Relaxation Enthusiast</p>
                  <p className="text-sm text-muted-foreground">
                    You've completed 5 relaxation exercises. Great dedication!
                  </p>
                </div>
              </div>
            )}

            {improvement > 0 && (
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-green-100 flex items-center justify-center">
                  <span className="text-green-600 font-bold">✓</span>
                </div>
                <div className="flex-1">
                  <p className="font-medium text-foreground">Stress Reducer</p>
                  <p className="text-sm text-muted-foreground">
                    Your stress levels are improving. Keep up the great work!
                  </p>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
          <CardDescription>Your latest stress logs</CardDescription>
        </CardHeader>
        <CardContent>
          {history && history.length > 0 ? (
            <div className="space-y-3">
              {history.slice(0, 5).map((entry) => (
                <div key={entry.id} className="flex items-center justify-between p-3 bg-card rounded-lg border border-border">
                  <div className="flex-1">
                    <p className="font-medium text-foreground">
                      Stress Level: {entry.stressLevel}/10
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {new Date(entry.loggedAt).toLocaleDateString("en-US", {
                        weekday: "short",
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                  <div className="text-2xl font-bold text-primary">{entry.stressLevel}</div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground text-center py-6">No activity yet. Start logging your stress!</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
