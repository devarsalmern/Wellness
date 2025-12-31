import { useProfile, useDailyLog, useUpdateDailyLog } from "@/hooks/use-health-data";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Plus, Flame, Droplets, Footprints, Moon, Dumbbell } from "lucide-react";
import { format } from "date-fns";
import { Skeleton } from "@/components/ui/skeleton";

export default function Dashboard() {
  const { data: profile, isLoading: loadingProfile } = useProfile();
  const { data: dailyLog, isLoading: loadingLog } = useDailyLog();
  const { mutate: updateLog } = useUpdateDailyLog();

  if (loadingProfile || loadingLog) return <DashboardSkeleton />;

  const caloriesPercent = dailyLog && profile?.dailyCalories 
    ? Math.min(100, (dailyLog.caloriesConsumed || 0) / profile.dailyCalories * 100) 
    : 0;

  const waterPercent = dailyLog 
    ? Math.min(100, (dailyLog.waterIntake || 0) / 2500 * 100) 
    : 0;

  const handleAddWater = () => {
    updateLog({ waterIntake: (dailyLog?.waterIntake || 0) + 250 });
  };

  const handleAddCalories = () => {
    // In a real app this would open a food logger
    const amount = Number(prompt("Enter calories consumed:", "300"));
    if (amount > 0) {
      updateLog({ caloriesConsumed: (dailyLog?.caloriesConsumed || 0) + amount });
    }
  };

  return (
    <div className="space-y-6 pb-20">
      <header className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-display font-bold text-foreground">
            Hello, {profile?.gender === 'female' ? 'Wellness Warrior' : 'Fitness Enthusiast'}
          </h2>
          <p className="text-muted-foreground">{format(new Date(), "EEEE, MMMM do")}</p>
        </div>
      </header>

      {/* Main Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Calorie Card */}
        <Card className="border-none shadow-lg bg-gradient-to-br from-orange-50 to-white">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Calories</CardTitle>
            <Flame className="w-4 h-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-display text-orange-600">
              {dailyLog?.caloriesConsumed || 0}
              <span className="text-sm font-normal text-muted-foreground ml-1">
                / {profile?.dailyCalories || 2000}
              </span>
            </div>
            <Progress value={caloriesPercent} className="h-2 mt-3 bg-orange-100" indicatorClassName="bg-orange-500" />
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={handleAddCalories}
              className="mt-4 w-full text-orange-600 hover:text-orange-700 hover:bg-orange-100"
            >
              <Plus className="w-4 h-4 mr-2" /> Add Meal
            </Button>
          </CardContent>
        </Card>

        {/* Water Card */}
        <Card className="border-none shadow-lg bg-gradient-to-br from-blue-50 to-white">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Hydration</CardTitle>
            <Droplets className="w-4 h-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-display text-blue-600">
              {dailyLog?.waterIntake || 0}
              <span className="text-sm font-normal text-muted-foreground ml-1">
                / 2500 ml
              </span>
            </div>
            <Progress value={waterPercent} className="h-2 mt-3 bg-blue-100" indicatorClassName="bg-blue-500" />
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={handleAddWater}
              className="mt-4 w-full text-blue-600 hover:text-blue-700 hover:bg-blue-100"
            >
              <Plus className="w-4 h-4 mr-2" /> Add Water (250ml)
            </Button>
          </CardContent>
        </Card>

        {/* Steps Card */}
        <Card className="border-none shadow-lg bg-gradient-to-br from-green-50 to-white">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Steps</CardTitle>
            <Footprints className="w-4 h-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-display text-green-600">
              {dailyLog?.steps || 0}
              <span className="text-sm font-normal text-muted-foreground ml-1">
                / 10,000
              </span>
            </div>
            <Progress 
              value={Math.min(100, (dailyLog?.steps || 0) / 10000 * 100)} 
              className="h-2 mt-3 bg-green-100" 
              indicatorClassName="bg-green-500" 
            />
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => {
                const steps = Number(prompt("Add steps:", "1000"));
                if (steps > 0) updateLog({ steps: (dailyLog?.steps || 0) + steps });
              }}
              className="mt-4 w-full text-green-600 hover:text-green-700 hover:bg-green-100"
            >
              <Plus className="w-4 h-4 mr-2" /> Log Steps
            </Button>
          </CardContent>
        </Card>

        {/* Sleep Card */}
        <Card className="border-none shadow-lg bg-gradient-to-br from-indigo-50 to-white">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Sleep</CardTitle>
            <Moon className="w-4 h-4 text-indigo-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-display text-indigo-600">
              {dailyLog?.sleepHours || 0}
              <span className="text-sm font-normal text-muted-foreground ml-1">
                / 8 hrs
              </span>
            </div>
            <Progress 
              value={Math.min(100, (dailyLog?.sleepHours || 0) / 8 * 100)} 
              className="h-2 mt-3 bg-indigo-100" 
              indicatorClassName="bg-indigo-500" 
            />
             <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => {
                const hrs = Number(prompt("Hours slept:", "7"));
                if (hrs > 0) updateLog({ sleepHours: hrs });
              }}
              className="mt-4 w-full text-indigo-600 hover:text-indigo-700 hover:bg-indigo-100"
            >
              <Plus className="w-4 h-4 mr-2" /> Log Sleep
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Recommended Section (Placeholder for complex logic) */}
      <section>
        <h3 className="text-xl font-display font-bold mb-4">Today's Focus</h3>
        <Card className="bg-gradient-to-r from-primary to-primary/80 text-white shadow-lg border-none">
          <CardContent className="p-6">
            <div className="flex justify-between items-start">
              <div>
                <h4 className="text-lg font-bold mb-2">Full Body HIIT</h4>
                <p className="text-white/90 mb-4 text-sm max-w-md">
                  Boost your metabolism with this 20-minute high-intensity session designed to burn fat and build endurance.
                </p>
                <Button variant="secondary" className="bg-white text-primary hover:bg-white/90">
                  Start Workout
                </Button>
              </div>
              <div className="hidden sm:block bg-white/20 p-3 rounded-full">
                <Dumbbell className="w-8 h-8 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center mb-6">
        <div className="space-y-2">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-32" />
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map(i => (
          <Skeleton key={i} className="h-40 rounded-xl" />
        ))}
      </div>
    </div>
  );
}
