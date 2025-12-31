import { Button } from "@/components/ui/button";
import { ArrowRight, Activity, Heart, ShieldCheck } from "lucide-react";

export default function LandingPage() {
  const handleLogin = () => {
    window.location.href = "/api/login";
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Navbar */}
      <nav className="border-b py-4">
        <div className="max-w-6xl mx-auto px-6 flex justify-between items-center">
          <div className="flex items-center gap-2 font-display font-bold text-2xl text-primary">
            <span className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">🌿</span>
            Wellness
          </div>
          <Button onClick={handleLogin} variant="outline" className="rounded-full px-6">
            Sign In
          </Button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="py-20 md:py-32 px-6 max-w-6xl mx-auto grid md:grid-cols-2 gap-12 items-center">
        <div className="space-y-8 animate-in slide-in-from-bottom-8 duration-700">
          <h1 className="text-5xl md:text-6xl font-display font-bold text-foreground leading-tight">
            Your Personal <br/>
            <span className="text-primary">AI Health Coach</span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-md leading-relaxed">
            Personalized meal plans, smart workout routines, and a 24/7 AI assistant to guide your wellness journey.
          </p>
          <Button onClick={handleLogin} size="lg" className="h-14 px-8 text-lg rounded-full bg-primary hover:bg-primary/90 shadow-xl shadow-primary/20">
            Get Started <ArrowRight className="ml-2 w-5 h-5" />
          </Button>
        </div>
        
        <div className="relative animate-in fade-in duration-1000 delay-300">
          <div className="absolute inset-0 bg-gradient-to-tr from-green-100 to-blue-50 rounded-full blur-3xl opacity-60 -z-10" />
          {/* Abstract UI representation */}
          <div className="bg-white rounded-3xl shadow-2xl p-6 rotate-3 border border-gray-100 max-w-sm mx-auto">
             <div className="flex items-center gap-4 mb-6">
               <div className="w-12 h-12 rounded-full bg-gray-100" />
               <div className="space-y-2">
                 <div className="h-4 w-32 bg-gray-100 rounded" />
                 <div className="h-3 w-20 bg-gray-50 rounded" />
               </div>
             </div>
             <div className="space-y-4">
               <div className="h-32 bg-primary/5 rounded-2xl flex items-center justify-center text-primary/20">Chart</div>
               <div className="h-12 bg-gray-50 rounded-xl" />
               <div className="h-12 bg-gray-50 rounded-xl" />
             </div>
          </div>
          {/* Floating badge */}
          <div className="absolute -bottom-6 -left-6 bg-white p-4 rounded-2xl shadow-xl flex items-center gap-3 animate-bounce duration-[3000ms]">
            <div className="bg-green-100 p-2 rounded-full text-green-600">
              <Activity className="w-6 h-6" />
            </div>
            <div>
              <div className="font-bold text-sm">Goal Reached</div>
              <div className="text-xs text-muted-foreground">-2.5 kg this month</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24 bg-gray-50">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-display font-bold mb-4">Holistic Wellness</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">Everything you need to track, plan, and improve your health in one beautiful application.</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            <FeatureCard 
              icon={<Activity className="w-6 h-6 text-blue-500" />}
              title="Smart Tracking"
              desc="Log calories, water, and steps with a tap. Visualize your progress over time."
            />
            <FeatureCard 
              icon={<Heart className="w-6 h-6 text-red-500" />}
              title="AI Meal Plans"
              desc="Get weekly nutrition plans generated specifically for your dietary preferences."
            />
            <FeatureCard 
              icon={<ShieldCheck className="w-6 h-6 text-green-500" />}
              title="Privacy First"
              desc="Your health data is private and secure. We never sell your personal information."
            />
          </div>
        </div>
      </section>
    </div>
  );
}

function FeatureCard({ icon, title, desc }: { icon: any, title: string, desc: string }) {
  return (
    <div className="bg-white p-8 rounded-2xl shadow-sm border hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
      <div className="w-12 h-12 rounded-xl bg-gray-50 flex items-center justify-center mb-6">
        {icon}
      </div>
      <h3 className="text-xl font-bold mb-3">{title}</h3>
      <p className="text-muted-foreground leading-relaxed">
        {desc}
      </p>
    </div>
  );
}
