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
    <div className="space-y-8 pb-24 max-w-7xl mx-auto">
      <header className="flex justify-between items-end mb-8 animate-in fade-in slide-in-from-top-4 duration-500">
        <div>
          <h2 className="text-4xl font-display font-black tracking-tight text-foreground">
            {profile?.gender === 'female' ? 'Warrior' : 'Enthusiast'} {profile?.userId?.split('-')[0] || 'User'}
          </h2>
          <p className="text-muted-foreground font-medium text-lg mt-1">{format(new Date(), "EEEE, MMMM do")}</p>
        </div>
        <div className="hidden md:flex gap-2">
           <Button variant="outline" size="sm" className="rounded-full h-10 px-4">Insights</Button>
           <Button variant="default" size="sm" className="rounded-full h-10 px-4 bg-primary text-white">Refresh Stats</Button>
        </div>
      </header>

      {/* Main Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Calorie Card */}
        <Card className="border-none shadow-lg bg-gradient-to-br from-orange-50 to-white dark:from-orange-950 dark:to-background card-hover">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Calories</CardTitle>
            <Flame className="w-4 h-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-display text-orange-600 dark:text-orange-400">
              {dailyLog?.caloriesConsumed || 0}
              <span className="text-sm font-normal text-muted-foreground ml-1">
                / {profile?.dailyCalories || 2000}
              </span>
            </div>
            <Progress value={caloriesPercent} className="h-2 mt-3 bg-orange-100 dark:bg-orange-900" indicatorClassName="bg-orange-500" />
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={handleAddCalories}
              className="mt-4 w-full text-orange-600 dark:text-orange-400 hover:text-orange-700 hover:bg-orange-100 dark:hover:bg-orange-900/50 rounded-xl"
            >
              <Plus className="w-4 h-4 mr-2" /> Add Meal
            </Button>
          </CardContent>
        </Card>

        {/* Water Card */}
        <Card className="border-none shadow-lg bg-gradient-to-br from-blue-50 to-white dark:from-blue-950 dark:to-background card-hover">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Hydration</CardTitle>
            <Droplets className="w-4 h-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-display text-blue-600 dark:text-blue-400">
              {dailyLog?.waterIntake || 0}
              <span className="text-sm font-normal text-muted-foreground ml-1">
                / 2500 ml
              </span>
            </div>
            <Progress value={waterPercent} className="h-2 mt-3 bg-blue-100 dark:bg-blue-900" indicatorClassName="bg-blue-500" />
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={handleAddWater}
              className="mt-4 w-full text-blue-600 dark:text-blue-400 hover:text-blue-700 hover:bg-blue-100 dark:hover:bg-blue-900/50 rounded-xl"
            >
              <Plus className="w-4 h-4 mr-2" /> Add Water
            </Button>
          </CardContent>
        </Card>

        {/* Steps Card */}
        <Card className="border-none shadow-lg bg-gradient-to-br from-green-50 to-white dark:from-green-950 dark:to-background card-hover">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Steps</CardTitle>
            <Footprints className="w-4 h-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-display text-green-600 dark:text-green-400">
              {dailyLog?.steps || 0}
              <span className="text-sm font-normal text-muted-foreground ml-1">
                / 10,000
              </span>
            </div>
            <Progress 
              value={Math.min(100, (dailyLog?.steps || 0) / 10000 * 100)} 
              className="h-2 mt-3 bg-green-100 dark:bg-green-900" 
              indicatorClassName="bg-green-500" 
            />
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => {
                const steps = Number(prompt("Add steps:", "1000"));
                if (steps > 0) updateLog({ steps: (dailyLog?.steps || 0) + steps });
              }}
              className="mt-4 w-full text-green-600 dark:text-green-400 hover:text-green-700 hover:bg-green-100 dark:hover:bg-green-900/50 rounded-xl"
            >
              <Plus className="w-4 h-4 mr-2" /> Log Steps
            </Button>
          </CardContent>
        </Card>

        {/* Sleep Card */}
        <Card className="border-none shadow-lg bg-gradient-to-br from-indigo-50 to-white dark:from-indigo-950 dark:to-background card-hover">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Sleep</CardTitle>
            <Moon className="w-4 h-4 text-indigo-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-display text-indigo-600 dark:text-indigo-400">
              {dailyLog?.sleepHours || 0}
              <span className="text-sm font-normal text-muted-foreground ml-1">
                / 8 hrs
              </span>
            </div>
            <Progress 
              value={Math.min(100, (dailyLog?.sleepHours || 0) / 8 * 100)} 
              className="h-2 mt-3 bg-indigo-100 dark:bg-indigo-900" 
              indicatorClassName="bg-indigo-500" 
            />
             <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => {
                const hrs = Number(prompt("Hours slept:", "7"));
                if (hrs > 0) updateLog({ sleepHours: hrs });
              }}
              className="mt-4 w-full text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 rounded-xl"
            >
              <Plus className="w-4 h-4 mr-2" /> Log Sleep
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Recommended Section (AI Tips) */}
      <section className="animate-in fade-in slide-in-from-bottom-8 duration-700 delay-300">
        <h3 className="text-xl font-display font-bold mb-4 flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-primary" />
          Today's AI Focus
        </h3>
        <Card className="bg-gradient-to-r from-primary to-green-600 text-white shadow-xl border-none hover-elevate transition-all duration-500 overflow-hidden relative">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-20 -mt-20 blur-3xl pointer-events-none" />
          <CardContent className="p-8 relative z-10">
            <div className="flex flex-col md:flex-row justify-between items-center gap-6">
              <div className="text-center md:text-left">
                <h4 className="text-2xl font-bold mb-2">Personalized Full Body HIIT</h4>
                <p className="text-white/90 mb-6 text-base max-w-xl leading-relaxed">
                  Based on your goals to {profile?.goal?.replace('_', ' ')}, we recommend this 20-minute session to maximize your {profile?.activityLevel?.replace('_', ' ')} energy expenditure.
                </p>
                <div className="flex flex-wrap gap-3 justify-center md:justify-start">
                  <Button variant="secondary" className="bg-white text-primary hover:bg-white/90 rounded-full px-8 h-12 font-bold shadow-md" asChild>
                    <a href="/workouts">Start Now</a>
                  </Button>
                  <Button variant="outline" className="border-white/40 bg-white/10 text-white hover:bg-white/20 rounded-full px-8 h-12 backdrop-blur-sm" asChild>
                    <a href="/chat">Ask AI Details</a>
                  </Button>
                </div>
              </div>
              <div className="bg-white/20 p-6 rounded-3xl backdrop-blur-md border border-white/20 hidden lg:block">
                <Dumbbell className="w-16 h-16 text-white animate-bounce" />
              </div>
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}

import { Sparkles } from "lucide-react";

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
