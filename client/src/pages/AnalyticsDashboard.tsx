import { useMemo, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { ExercisePlayer } from "@/components/ExercisePlayer";
import { trpc } from "@/lib/trpc";
import { Loader2, Zap } from "lucide-react";

export default function AnalyticsDashboard() {
  const analyticsQuery = trpc.progress.analytics.useQuery({ days: 30 });
  const recommendQuery = trpc.resources.recommend.useQuery();
  const { data, isLoading } = analyticsQuery;
  const [selectedResource, setSelectedResource] = useState<any | null>(null);
  const [isPlayerOpen, setIsPlayerOpen] = useState(false);

  // Process data for charts
  const stressChartData = useMemo(() => {
    if (!data?.stressHistory) return [];
    return data.stressHistory
      .slice()
      .reverse()
      .map((entry) => ({
        date: new Date(entry.loggedAt).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
        stress: entry.stressLevel,
        fullDate: new Date(entry.loggedAt).toISOString(),
      }));
  }, [data?.stressHistory]);

  const categoryChartData = useMemo(() => {
    if (!data?.categoryStats) return [];
    return Object.entries(data.categoryStats).map(([category, count]) => ({
      name: category,
      value: count,
    }));
  }, [data?.categoryStats]);

  const COLORS = [
    "oklch(0.68 0.10 240)", // Light blue
    "oklch(0.65 0.08 150)", // Sage green
    "oklch(0.72 0.10 240)", // Light blue accent
    "oklch(0.60 0.12 240)", // Medium blue
    "oklch(0.75 0.05 150)", // Light sage
  ];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const handleStartExercise = (resource: any) => {
    setSelectedResource(resource);
    setIsPlayerOpen(true);
  };

  const handleClosePlayer = () => {
    setIsPlayerOpen(false);
    setSelectedResource(null);
  };

  return (
    <>
    <div className="space-y-6">
      {/* Recommended Exercise Card */}
      {recommendQuery.data?.resources && recommendQuery.data.resources.length > 0 && (
        <Card className="border-2 border-blue-200 dark:border-blue-900 bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-950 dark:to-cyan-950">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                  Recommended for Today
                </CardTitle>
                <CardDescription className="mt-1">
                  Based on your stress level ({recommendQuery.data.stressLevel}/10)
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <p className="text-sm text-slate-700 dark:text-slate-300">
                {recommendQuery.data.resources[0]?.description}
              </p>
              <Button
                onClick={() => handleStartExercise(recommendQuery.data.resources[0])}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white"
              >
                Start Now
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Average Stress</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">{data?.averageStress || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">out of 10</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Entries Logged</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">{data?.stressHistory.length || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">in last 30 days</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Current Streak</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-secondary">{data?.streak || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">consecutive days</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Exercises Done</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-accent">{data?.completedCount || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">relaxation sessions</p>
          </CardContent>
        </Card>
      </div>

      {/* Stress Trend Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Stress Trend</CardTitle>
          <CardDescription>Your stress levels over the last 30 days</CardDescription>
        </CardHeader>
        <CardContent>
          {stressChartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={stressChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis
                  dataKey="date"
                  stroke="var(--muted-foreground)"
                  style={{ fontSize: "12px" }}
                />
                <YAxis
                  domain={[0, 10]}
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
                <Legend />
                <Line
                  type="monotone"
                  dataKey="stress"
                  stroke="var(--primary)"
                  strokeWidth={2}
                  dot={{ fill: "var(--primary)", r: 4 }}
                  activeDot={{ r: 6 }}
                  name="Stress Level"
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-64 flex items-center justify-center text-muted-foreground">
              No stress data available yet. Start logging your stress levels!
            </div>
          )}
        </CardContent>
      </Card>

      {/* Exercise Categories */}
      {categoryChartData.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Exercise Breakdown</CardTitle>
            <CardDescription>Types of relaxation exercises you've completed</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={categoryChartData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {categoryChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--card)",
                    border: "1px solid var(--border)",
                    borderRadius: "var(--radius)",
                  }}
                  labelStyle={{ color: "var(--foreground)" }}
                />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}
    </div>

    {/* Exercise Player Modal */}
    {selectedResource && (
      <ExercisePlayer
        resource={selectedResource}
        isOpen={isPlayerOpen}
        onClose={handleClosePlayer}
      />
    )}
    </>
  );
}
