import { useMealPlans, useGenerateMealPlan } from "@/hooks/use-health-data";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2, Sparkles, ChefHat } from "lucide-react";
import { format, addDays, startOfWeek } from "date-fns";

export default function PlansPage() {
  const { data: plans, isLoading } = useMealPlans();
  const { mutate: generatePlan, isPending: isGenerating } = useGenerateMealPlan();

  if (isLoading) {
    return <div className="flex items-center justify-center h-64"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  const hasPlans = plans && plans.length > 0;

  return (
    <div className="space-y-6">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold">Meal Plans</h1>
          <p className="text-muted-foreground">Weekly nutrition tailored to your goals.</p>
        </div>
        <Button 
          onClick={() => generatePlan({ days: 7 })} 
          disabled={isGenerating}
          className="bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/25"
        >
          {isGenerating ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Sparkles className="w-4 h-4 mr-2" />}
          Generate with AI
        </Button>
      </header>

      {!hasPlans ? (
        <EmptyState onGenerate={() => generatePlan({ days: 7 })} isGenerating={isGenerating} />
      ) : (
        <Tabs defaultValue={plans[0]?.dayOfWeek} className="w-full">
          <TabsList className="w-full justify-start overflow-x-auto h-auto p-1 bg-transparent gap-2 mb-6">
            {plans.map((plan, idx) => (
              <TabsTrigger 
                key={plan.id} 
                value={plan.dayOfWeek + idx}
                className="data-[state=active]:bg-primary data-[state=active]:text-white data-[state=active]:shadow-md px-6 py-3 rounded-xl border bg-white"
              >
                <div className="flex flex-col items-center">
                  <span className="text-xs opacity-70 uppercase tracking-wide">Day</span>
                  <span className="font-bold capitalize">{plan.dayOfWeek}</span>
                </div>
              </TabsTrigger>
            ))}
          </TabsList>
          
          {plans.map((plan, idx) => (
            <TabsContent key={plan.id} value={plan.dayOfWeek + idx} className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="grid gap-6 md:grid-cols-3">
                {(plan.meals as any[]).map((meal, mealIdx) => (
                  <MealCard key={mealIdx} meal={meal} />
                ))}
              </div>
            </TabsContent>
          ))}
        </Tabs>
      )}
    </div>
  );
}

function MealCard({ meal }: { meal: any }) {
  return (
    <Card className="border-none shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden group">
      <div className="h-32 bg-secondary/30 relative flex items-center justify-center">
        {/* Unsplash image placeholder logic would go here, using a generic food icon for now */}
        <ChefHat className="w-12 h-12 text-secondary-foreground/40 group-hover:scale-110 transition-transform duration-500" />
        <div className="absolute top-2 left-2 bg-white/90 backdrop-blur px-2 py-1 rounded-md text-xs font-bold uppercase tracking-wider text-muted-foreground">
          {meal.type}
        </div>
      </div>
      <CardHeader className="pb-2">
        <CardTitle className="text-lg font-bold">{meal.name}</CardTitle>
        <CardDescription>{meal.calories} kcal</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex gap-2 text-xs text-muted-foreground">
          <div className="bg-gray-100 px-2 py-1 rounded">P: {meal.macros?.protein}g</div>
          <div className="bg-gray-100 px-2 py-1 rounded">C: {meal.macros?.carbs}g</div>
          <div className="bg-gray-100 px-2 py-1 rounded">F: {meal.macros?.fats}g</div>
        </div>
      </CardContent>
    </Card>
  );
}

function EmptyState({ onGenerate, isGenerating }: { onGenerate: () => void, isGenerating: boolean }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 bg-white rounded-3xl border border-dashed border-gray-200">
      <div className="bg-green-50 p-6 rounded-full mb-6">
        <ChefHat className="w-12 h-12 text-green-600" />
      </div>
      <h3 className="text-xl font-bold font-display mb-2">No Meal Plans Yet</h3>
      <p className="text-muted-foreground text-center max-w-sm mb-8">
        Your personal AI nutritionist is ready to create a custom plan based on your preferences and goals.
      </p>
      <Button 
        onClick={onGenerate} 
        disabled={isGenerating}
        size="lg"
        className="bg-primary hover:bg-primary/90 text-white"
      >
        {isGenerating ? "Creating Plan..." : "Generate First Plan"}
      </Button>
    </div>
  );
}
