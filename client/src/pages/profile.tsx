import { useProfile, useProgressLogs, useLogProgress, useUpdateProfile } from "@/hooks/use-health-data";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { format } from "date-fns";
import { Loader2, LogOut, TrendingUp, Scale, Settings } from "lucide-react";
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const { data: profile, isLoading } = useProfile();
  const { data: logs } = useProgressLogs();

  if (isLoading) return <div className="flex items-center justify-center h-64"><Loader2 className="animate-spin" /></div>;

  const chartData = logs?.map(log => ({
    date: format(new Date(log.date!), 'MMM d'),
    weight: log.weight,
  })).reverse() || [];

  return (
    <div className="space-y-6">
      {/* Header Profile Card */}
      <Card className="border-none shadow-lg overflow-hidden bg-gradient-to-r from-primary to-green-600 text-white">
        <CardContent className="p-8 flex flex-col md:flex-row items-center gap-6">
          <Avatar className="w-24 h-24 border-4 border-white/20 shadow-xl">
            <AvatarImage src={user?.profileImageUrl || undefined} />
            <AvatarFallback className="text-2xl font-display text-primary bg-white">
              {user?.firstName?.[0]}{user?.lastName?.[0]}
            </AvatarFallback>
          </Avatar>
          <div className="text-center md:text-left flex-1">
            <h1 className="text-3xl font-display font-bold mb-1">{user?.firstName} {user?.lastName}</h1>
            <p className="text-green-100 opacity-90">{user?.email}</p>
            <div className="flex gap-4 mt-4 justify-center md:justify-start">
              <div className="bg-white/10 px-4 py-2 rounded-lg backdrop-blur-sm">
                <span className="block text-xs opacity-70">Current</span>
                <span className="font-bold text-lg">{profile?.weight} kg</span>
              </div>
              <div className="bg-white/10 px-4 py-2 rounded-lg backdrop-blur-sm">
                <span className="block text-xs opacity-70">Target</span>
                <span className="font-bold text-lg">{profile?.targetWeight} kg</span>
              </div>
            </div>
          </div>
          <Button onClick={() => logout()} variant="secondary" className="bg-white/20 hover:bg-white/30 text-white border-0">
            <LogOut className="w-4 h-4 mr-2" /> Sign Out
          </Button>
        </CardContent>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Weight Chart */}
        <Card className="col-span-2 shadow-md border-none">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-primary" />
              Weight Progress
            </CardTitle>
            <LogWeightDialog currentWeight={profile?.weight || 0} />
          </CardHeader>
          <CardContent className="h-[300px]">
             {chartData.length > 0 ? (
               <ResponsiveContainer width="100%" height="100%">
                 <LineChart data={chartData}>
                   <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                   <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fill: '#6B7280', fontSize: 12}} dy={10} />
                   <YAxis axisLine={false} tickLine={false} tick={{fill: '#6B7280', fontSize: 12}} domain={['dataMin - 2', 'dataMax + 2']} />
                   <Tooltip 
                     contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}}
                   />
                   <Line type="monotone" dataKey="weight" stroke="hsl(var(--primary))" strokeWidth={3} dot={{r: 4, fill: 'hsl(var(--primary))', strokeWidth: 0}} activeDot={{r: 6}} />
                 </LineChart>
               </ResponsiveContainer>
             ) : (
               <div className="h-full flex items-center justify-center text-muted-foreground">
                 No progress data yet. Log your first weight!
               </div>
             )}
          </CardContent>
        </Card>

        {/* Stats Grid */}
        <Card className="shadow-md border-none">
           <CardHeader>
             <CardTitle className="flex items-center gap-2">
               <Scale className="w-5 h-5 text-secondary-foreground" />
               Stats
             </CardTitle>
           </CardHeader>
           <CardContent className="space-y-4">
             <div className="flex justify-between border-b pb-2">
               <span className="text-muted-foreground">Age</span>
               <span className="font-semibold">{profile?.age} years</span>
             </div>
             <div className="flex justify-between border-b pb-2">
               <span className="text-muted-foreground">Height</span>
               <span className="font-semibold">{profile?.height} cm</span>
             </div>
             <div className="flex justify-between border-b pb-2">
               <span className="text-muted-foreground">Activity Level</span>
               <span className="font-semibold capitalize">{profile?.activityLevel?.replace('_', ' ')}</span>
             </div>
             <div className="flex justify-between">
               <span className="text-muted-foreground">Goal</span>
               <span className="font-semibold capitalize">{profile?.goal?.replace('_', ' ')}</span>
             </div>
           </CardContent>
        </Card>
        
        {/* Settings Placeholder */}
        <Card className="shadow-md border-none bg-gray-50/50 dark:bg-card/50 border-dashed border-2 border-gray-200 dark:border-border">
           <CardHeader>
             <CardTitle className="flex items-center gap-2 text-muted-foreground">
               <Settings className="w-5 h-5" />
               Preferences
             </CardTitle>
           </CardHeader>
           <CardContent className="flex items-center justify-center h-40">
              <EditProfileDialog profile={profile} />
           </CardContent>
        </Card>
      </div>
    </div>
  );
}

function LogWeightDialog({ currentWeight }: { currentWeight: number }) {
  const { data: profile } = useProfile();
  const [weight, setWeight] = useState(currentWeight);
  const [isOpen, setIsOpen] = useState(false);
  const { mutate: logProgress, isPending } = useLogProgress();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile?.userId) return;
    logProgress({ userId: profile.userId, weight: Number(weight), mood: "neutral" }, {
      onSuccess: () => setIsOpen(false)
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline" className="hover-elevate">Log Weight</Button>
      </DialogTrigger>
      <DialogContent className="rounded-xl">
        <DialogHeader>
          <DialogTitle>Log Today's Weight</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 pt-4">
          <div className="space-y-2">
             <Label>Weight (kg)</Label>
             <Input 
               type="number" 
               step="0.1" 
               value={weight} 
               onChange={(e) => setWeight(Number(e.target.value))}
               className="text-lg rounded-lg"
             />
          </div>
          <Button type="submit" disabled={isPending} className="w-full rounded-lg">
            {isPending ? <Loader2 className="animate-spin" /> : "Save Log"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function EditProfileDialog({ profile }: { profile: any }) {
  const [formData, setFormData] = useState({
    age: profile?.age || "",
    height: profile?.height || "",
    targetWeight: profile?.targetWeight || "",
    activityLevel: profile?.activityLevel || "sedentary",
    goal: profile?.goal || "maintain"
  });
  const [isOpen, setIsOpen] = useState(false);
  const { mutate: updateProfile, isPending } = useUpdateProfile();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      ...formData,
      age: Number(formData.age),
      height: Number(formData.height),
      targetWeight: Number(formData.targetWeight)
    }, {
      onSuccess: () => setIsOpen(false)
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="w-full hover-elevate">Edit Profile Settings</Button>
      </DialogTrigger>
      <DialogContent className="rounded-xl max-w-md">
        <DialogHeader>
          <DialogTitle>Edit Profile</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Age</Label>
              <Input type="number" value={formData.age} onChange={e => setFormData({...formData, age: e.target.value})} className="rounded-lg" />
            </div>
            <div className="space-y-2">
              <Label>Height (cm)</Label>
              <Input type="number" value={formData.height} onChange={e => setFormData({...formData, height: e.target.value})} className="rounded-lg" />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Target Weight (kg)</Label>
            <Input type="number" value={formData.targetWeight} onChange={e => setFormData({...formData, targetWeight: e.target.value})} className="rounded-lg" />
          </div>
          <div className="space-y-2">
            <Label>Goal</Label>
            <select 
              value={formData.goal} 
              onChange={e => setFormData({...formData, goal: e.target.value})}
              className="w-full h-10 px-3 rounded-lg border bg-background"
            >
              <option value="lose_weight">Lose Weight</option>
              <option value="maintain">Maintain</option>
              <option value="gain_weight">Gain Weight</option>
            </select>
          </div>
          <Button type="submit" disabled={isPending} className="w-full rounded-lg mt-4">
            {isPending ? <Loader2 className="animate-spin" /> : "Save Changes"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

