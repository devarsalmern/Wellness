import { useWorkouts, useCompleteWorkout } from "@/hooks/use-health-data";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2, PlayCircle, CheckCircle2, Trophy, Clock, Zap } from "lucide-react";
import { cn } from "@/lib/utils";

export default function WorkoutsPage() {
  const { data: workouts, isLoading } = useWorkouts();
  const { mutate: completeWorkout, isPending } = useCompleteWorkout();

  if (isLoading) {
    return <div className="flex items-center justify-center h-64"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  const difficultyColor = (diff: string) => {
    switch(diff.toLowerCase()) {
      case 'beginner': return 'bg-primary/20 text-primary';
      case 'intermediate': return 'bg-orange-500/20 text-orange-500';
      case 'advanced': return 'bg-destructive/20 text-destructive';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  return (
    <div className="space-y-6">
      <header className="mb-8">
        <h1 className="text-3xl font-display font-bold">Workouts</h1>
        <p className="text-muted-foreground">Train smarter with personalized routines.</p>
      </header>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {workouts?.map((workout) => (
          <Card key={workout.id} className={cn(
            "group relative overflow-hidden transition-all duration-300 hover:shadow-xl border-none shadow-md bg-card",
            workout.isCompleted && "opacity-75 bg-muted"
          )}>
            {workout.isCompleted && (
              <div className="absolute top-4 right-4 z-10 bg-green-500 text-white p-1 rounded-full">
                <CheckCircle2 className="w-6 h-6" />
              </div>
            )}
            
            <div className="h-40 bg-card border-b relative p-6 flex flex-col justify-end text-card-foreground">
               {/* Decorative background circle */}
               <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-10 -mt-10" />
               
               <Badge className={cn("absolute top-4 left-4 border-none", difficultyColor(workout.difficulty))}>
                 {workout.difficulty}
               </Badge>

               <h3 className="text-xl font-bold relative z-10">{workout.title}</h3>
               <div className="flex items-center gap-4 mt-2 text-muted-foreground text-sm">
                 <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {workout.duration} min</span>
                 <span className="flex items-center gap-1"><Zap className="w-3 h-3" /> {workout.focusArea.replace('_', ' ')}</span>
               </div>
            </div>

            <CardContent className="pt-6">
              <div className="space-y-4">
                {(workout.exercises as any[]).map((ex, idx) => (
                  <div key={idx} className="flex flex-col gap-2 border-b border-border pb-4 last:border-0">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-foreground">{ex.name}</span>
                      <span className="text-primary font-bold bg-primary/10 px-2 py-0.5 rounded-full text-xs">{ex.reps}</span>
                    </div>
                    {ex.animationUrl && (
                      <div className="aspect-video w-full rounded-lg bg-muted overflow-hidden">
                        <img src={ex.animationUrl} alt={ex.name} className="w-full h-full object-cover" />
                      </div>
                    )}
                    <p className="text-xs text-muted-foreground leading-snug">{ex.instructions}</p>
                  </div>
                ))}
              </div>
            </CardContent>

            <CardFooter>
              <Button 
                onClick={() => completeWorkout(workout.id)}
                disabled={workout.isCompleted || isPending}
                className={cn(
                  "w-full rounded-xl h-11",
                  workout.isCompleted ? "bg-gray-200 text-gray-500 cursor-not-allowed" : "bg-primary hover:bg-primary/90"
                )}
              >
                {workout.isCompleted ? "Completed" : "Start Workout"}
                {!workout.isCompleted && <PlayCircle className="w-4 h-4 ml-2" />}
              </Button>
            </CardFooter>
          </Card>
        ))}

        {/* Create Custom Workout Button Placeholder */}
        <button className="h-full min-h-[300px] border-2 border-dashed border-border rounded-2xl flex flex-col items-center justify-center text-muted-foreground hover:border-primary/50 hover:bg-primary/5 transition-all gap-4">
          <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center text-muted-foreground">
            <Trophy className="w-8 h-8" />
          </div>
          <span className="font-medium">Discover More Workouts</span>
        </button>
      </div>
    </div>
  );
}
