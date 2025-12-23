import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ExercisePlayer } from "@/components/ExercisePlayer";
import { trpc } from "@/lib/trpc";
import { Loader2, Play, Volume2, FileText } from "lucide-react";

export default function RelaxationLibrary() {
  const resourcesQuery = trpc.resources.list.useQuery();
  const [selectedResource, setSelectedResource] = useState<any | null>(null);
  const [isPlayerOpen, setIsPlayerOpen] = useState(false);

  const handleStartExercise = (resource: any) => {
    setSelectedResource(resource);
    setIsPlayerOpen(true);
  };

  const handleClosePlayer = () => {
    setIsPlayerOpen(false);
    setSelectedResource(null);
  };

  if (resourcesQuery.isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const resources = resourcesQuery.data || [];

  const getResourceIcon = (type: string) => {
    switch (type) {
      case "video":
        return <Play className="h-5 w-5" />;
      case "audio":
        return <Volume2 className="h-5 w-5" />;
      case "text":
        return <FileText className="h-5 w-5" />;
      default:
        return null;
    }
  };

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      Breathing: "bg-blue-100 text-blue-800",
      Meditation: "bg-green-100 text-green-800",
      Sleep: "bg-purple-100 text-purple-800",
      Focus: "bg-orange-100 text-orange-800",
      Yoga: "bg-pink-100 text-pink-800",
      Music: "bg-indigo-100 text-indigo-800",
      Anxiety: "bg-red-100 text-red-800",
      Relaxation: "bg-teal-100 text-teal-800",
      Mindfulness: "bg-cyan-100 text-cyan-800",
      Energy: "bg-yellow-100 text-yellow-800",
      Motivation: "bg-lime-100 text-lime-800",
    };
    return colors[category] || "bg-gray-100 text-gray-800";
  };

  return (
    <>
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Relaxation Library</h2>
          <p className="text-muted-foreground mt-1">
            Explore our collection of calming exercises and relaxation techniques
          </p>
        </div>

        {resources.length === 0 ? (
          <Card>
            <CardContent className="pt-6">
              <div className="text-center py-12">
                <p className="text-muted-foreground">No resources available yet.</p>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {resources.map((resource) => (
              <Card
                key={resource.id}
                className="hover:shadow-lg transition-shadow"
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <CardTitle className="text-lg line-clamp-2">{resource.title}</CardTitle>
                      <CardDescription className="mt-1 line-clamp-2">
                        {resource.description}
                      </CardDescription>
                    </div>
                    <div className="text-primary">{getResourceIcon(resource.type)}</div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex flex-wrap gap-2">
                    <Badge variant="secondary" className={getCategoryColor(resource.category)}>
                      {resource.category}
                    </Badge>
                    <Badge variant="outline" className="text-xs">
                      {resource.type}
                    </Badge>
                  </div>

                  {resource.duration && (
                    <p className="text-xs text-muted-foreground">
                      Duration: {Math.round(resource.duration / 60)} min
                    </p>
                  )}

                  <Button
                    onClick={() => handleStartExercise(resource)}
                    className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
                  >
                    <Play className="mr-2 h-4 w-4" />
                    Start Exercise
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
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
