import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/use-auth";
import { LayoutShell } from "@/components/layout-shell";
import { Loader2, Sun, Moon } from "lucide-react";
import NotFound from "@/pages/not-found";
import { useState, useEffect } from "react";

// Theme Provider Component
function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    return (localStorage.getItem("theme") as "light" | "dark") || "light";
  });

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove("light", "dark");
    root.classList.add(theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  const toggleTheme = () => setTheme(prev => prev === "light" ? "dark" : "light");

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors duration-300">
      <div className="fixed top-4 right-20 z-50">
        <button
          onClick={() => setTheme(prev => prev === "light" ? "dark" : "light")}
          className="p-2 rounded-full bg-secondary text-secondary-foreground hover-elevate shadow-sm"
          data-testid="button-theme-toggle"
        >
          {theme === "light" ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
        </button>
      </div>
      {children}
    </div>
  );
}

// Pages
import LandingPage from "@/pages/landing";
import Onboarding from "@/pages/onboarding";
import Dashboard from "@/pages/dashboard";
import PlansPage from "@/pages/plans";
import WorkoutsPage from "@/pages/workouts";
import ChatPage from "@/pages/chat";
import ProfilePage from "@/pages/profile";
import { useProfile } from "@/hooks/use-health-data";

function AuthenticatedApp() {
  const { data: profile, isLoading } = useProfile();
  const [location] = useLocation();

  if (isLoading) {
    return <div className="h-screen flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  // If no profile exists, force onboarding
  if (!profile && location !== "/onboarding") {
    window.location.href = "/onboarding";
    return null;
  }

  // If profile exists but user tries to go to onboarding, redirect to dashboard
  if (profile && location === "/onboarding") {
    window.location.href = "/";
    return null;
  }

  if (location === "/onboarding") {
    return <Onboarding />;
  }

  return (
    <LayoutShell>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/plans" component={PlansPage} />
        <Route path="/workouts" component={WorkoutsPage} />
        <Route path="/chat" component={ChatPage} />
        <Route path="/profile" component={ProfilePage} />
        <Route component={NotFound} />
      </Switch>
    </LayoutShell>
  );
}

function Router() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <div className="h-screen flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  if (!user) {
    return <LandingPage />;
  }

  return <AuthenticatedApp />;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
