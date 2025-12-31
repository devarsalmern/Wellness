import { useState } from "react";
import { useCreateProfile } from "@/hooks/use-health-data";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Loader2, ArrowRight, UserCircle, Ruler, Activity, Target } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";

export default function Onboarding() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { mutateAsync: createProfile, isPending } = useCreateProfile();
  const [step, setStep] = useState(1);
  
  const [formData, setFormData] = useState({
    userId: user?.id,
    age: 25,
    gender: "female",
    height: 170,
    weight: 70,
    activityLevel: "moderate",
    goal: "maintain",
    targetWeight: 70,
    dietaryPreferences: [] as string[],
    allergies: [] as string[],
  });

  const handleNext = () => setStep(s => s + 1);
  const handleBack = () => setStep(s => s - 1);

  const handleSubmit = async () => {
    try {
      if (!user?.id) return;
      await createProfile({
        ...formData,
        userId: user.id,
        // Ensure numbers are numbers
        age: Number(formData.age),
        height: Number(formData.height),
        weight: Number(formData.weight),
        targetWeight: Number(formData.targetWeight),
        dailyCalories: 2000, // Default starting value
      });
      setLocation("/");
    } catch (error) {
      console.error(error);
    }
  };

  const updateField = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <Card className="max-w-md w-full shadow-xl border-none">
        <CardHeader className="text-center pb-2">
          <div className="mx-auto w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center text-primary mb-4">
            {step === 1 && <UserCircle className="w-6 h-6" />}
            {step === 2 && <Ruler className="w-6 h-6" />}
            {step === 3 && <Activity className="w-6 h-6" />}
            {step === 4 && <Target className="w-6 h-6" />}
          </div>
          <CardTitle className="text-2xl font-display">Let's get to know you</CardTitle>
          <CardDescription>Step {step} of 4</CardDescription>
        </CardHeader>

        <CardContent className="space-y-6 pt-4">
          {step === 1 && (
            <div className="space-y-4 animate-in slide-in-from-right duration-300">
              <div className="space-y-2">
                <Label>How old are you?</Label>
                <Input 
                  type="number" 
                  value={formData.age} 
                  onChange={(e) => updateField("age", e.target.value)} 
                  className="h-12 text-lg"
                />
              </div>
              <div className="space-y-2">
                <Label>Gender</Label>
                <Select value={formData.gender} onValueChange={(v) => updateField("gender", v)}>
                  <SelectTrigger className="h-12"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="female">Female</SelectItem>
                    <SelectItem value="male">Male</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4 animate-in slide-in-from-right duration-300">
              <div className="space-y-2">
                <Label>Height (cm)</Label>
                <Input 
                  type="number" 
                  value={formData.height} 
                  onChange={(e) => updateField("height", e.target.value)} 
                  className="h-12 text-lg"
                />
              </div>
              <div className="space-y-2">
                <Label>Current Weight (kg)</Label>
                <Input 
                  type="number" 
                  value={formData.weight} 
                  onChange={(e) => updateField("weight", e.target.value)} 
                  className="h-12 text-lg"
                />
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4 animate-in slide-in-from-right duration-300">
              <div className="space-y-2">
                <Label>How active are you?</Label>
                <div className="grid gap-3">
                  {[
                    { val: "sedentary", label: "Sedentary", desc: "Little to no exercise" },
                    { val: "light", label: "Lightly Active", desc: "Light exercise 1-3 days/week" },
                    { val: "moderate", label: "Moderately Active", desc: "Exercise 3-5 days/week" },
                    { val: "active", label: "Very Active", desc: "Hard exercise 6-7 days/week" }
                  ].map((level) => (
                    <button
                      key={level.val}
                      onClick={() => updateField("activityLevel", level.val)}
                      className={`p-4 rounded-xl border-2 text-left transition-all ${
                        formData.activityLevel === level.val 
                          ? "border-primary bg-primary/5 ring-1 ring-primary" 
                          : "border-gray-100 hover:border-primary/50"
                      }`}
                    >
                      <div className="font-semibold text-foreground">{level.label}</div>
                      <div className="text-sm text-muted-foreground">{level.desc}</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4 animate-in slide-in-from-right duration-300">
              <div className="space-y-2">
                <Label>What is your primary goal?</Label>
                <Select value={formData.goal} onValueChange={(v) => updateField("goal", v)}>
                  <SelectTrigger className="h-12"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="lose_weight">Lose Weight</SelectItem>
                    <SelectItem value="maintain">Maintain Weight</SelectItem>
                    <SelectItem value="gain_muscle">Gain Muscle</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              {formData.goal !== "maintain" && (
                <div className="space-y-2 animate-in fade-in">
                  <Label>Target Weight (kg)</Label>
                  <Input 
                    type="number" 
                    value={formData.targetWeight} 
                    onChange={(e) => updateField("targetWeight", e.target.value)} 
                    className="h-12 text-lg"
                  />
                </div>
              )}
            </div>
          )}

          <div className="flex gap-3 pt-4">
            {step > 1 && (
              <Button variant="outline" onClick={handleBack} className="w-full h-12 rounded-xl">
                Back
              </Button>
            )}
            
            {step < 4 ? (
              <Button onClick={handleNext} className="w-full h-12 rounded-xl bg-primary hover:bg-primary/90">
                Continue <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            ) : (
              <Button 
                onClick={handleSubmit} 
                disabled={isPending}
                className="w-full h-12 rounded-xl bg-primary hover:bg-primary/90"
              >
                {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Complete Profile"}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
