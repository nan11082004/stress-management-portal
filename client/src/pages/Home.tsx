import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { getLoginUrl } from "@/const";
import { useState } from "react";
import StressLogForm from "./StressLogForm";
import AnalyticsDashboard from "./AnalyticsDashboard";
import RelaxationLibrary from "./RelaxationLibrary";
import ProgressPage from "./ProgressPage";

type TabType = "dashboard" | "log" | "library" | "progress";

export default function Home() {
  const { user, loading, isAuthenticated, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<TabType>("dashboard");

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-accent/30 to-background">
        <div className="container mx-auto px-4 py-12">
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
              Stress Management Portal
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Track your daily stress levels, receive personalized relaxation recommendations, and monitor your progress toward better mental wellness.
            </p>
          </div>

          {/* Features Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
            <div className="bg-card rounded-lg p-6 border border-border">
              <div className="text-3xl mb-3">📊</div>
              <h3 className="font-semibold text-foreground mb-2">Track Stress</h3>
              <p className="text-sm text-muted-foreground">
                Log your daily stress levels on a 1-10 scale with optional notes
              </p>
            </div>

            <div className="bg-card rounded-lg p-6 border border-border">
              <div className="text-3xl mb-3">🎯</div>
              <h3 className="font-semibold text-foreground mb-2">Get Recommendations</h3>
              <p className="text-sm text-muted-foreground">
                Receive personalized relaxation techniques based on your stress level
              </p>
            </div>

            <div className="bg-card rounded-lg p-6 border border-border">
              <div className="text-3xl mb-3">🧘</div>
              <h3 className="font-semibold text-foreground mb-2">Relaxation Library</h3>
              <p className="text-sm text-muted-foreground">
                Access breathing exercises, meditation videos, and calming audio
              </p>
            </div>

            <div className="bg-card rounded-lg p-6 border border-border">
              <div className="text-3xl mb-3">📈</div>
              <h3 className="font-semibold text-foreground mb-2">Monitor Progress</h3>
              <p className="text-sm text-muted-foreground">
                Visualize your stress reduction journey with detailed analytics
              </p>
            </div>
          </div>

          {/* CTA Button */}
          <div className="text-center">
            <Button
              onClick={() => window.location.href = getLoginUrl()}
              className="bg-primary hover:bg-primary/90 text-primary-foreground px-8 py-6 text-lg rounded-lg"
            >
              Get Started
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Stress Management Portal</h1>
            <p className="text-sm text-muted-foreground">Welcome, {user?.name || "User"}</p>
          </div>
          <Button
            onClick={logout}
            variant="outline"
            className="text-foreground border-border hover:bg-accent"
          >
            Logout
          </Button>
        </div>
      </header>

      {/* Navigation Tabs */}
      <div className="bg-card border-b border-border">
        <div className="container mx-auto px-4">
          <div className="flex gap-2 overflow-x-auto">
            {[
              { id: "dashboard", label: "Dashboard" },
              { id: "log", label: "Log Stress" },
              { id: "library", label: "Library" },
              { id: "progress", label: "Progress" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as TabType)}
                className={`px-4 py-3 font-medium text-sm whitespace-nowrap border-b-2 transition-colors ${
                  activeTab === tab.id
                    ? "border-primary text-primary"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {activeTab === "dashboard" && <AnalyticsDashboard />}
        {activeTab === "log" && <StressLogForm />}
        {activeTab === "library" && <RelaxationLibrary />}
        {activeTab === "progress" && <ProgressPage />}
      </main>
    </div>
  );
}
