import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { BottomNav, DesktopNav } from "@/components/bottom-nav";
import { ThemeToggle } from "@/components/theme-toggle";
import { AdminModeProvider } from "@/contexts/admin-mode";
import { AdminToolbar } from "@/components/admin-toolbar";
import Home from "@/pages/home";
import Courts from "@/pages/courts";
import Members from "@/pages/members";
import Payments from "@/pages/payments";
import Settings from "@/pages/settings";
import TeamMatch from "@/pages/team-match";
import MonthlyMeeting from "@/pages/monthly-meeting";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/courts" component={Courts} />
      <Route path="/members" component={Members} />
      <Route path="/payments" component={Payments} />
      <Route path="/settings" component={Settings} />
      <Route path="/team-match" component={TeamMatch} />
      <Route path="/monthly-meeting" component={MonthlyMeeting} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AdminModeProvider>
          <div className="min-h-screen bg-background">
            <DesktopNav />
            <div className="fixed top-0 right-0 p-3 z-50 lg:top-2 lg:right-4">
              <ThemeToggle />
            </div>
            <main className="pb-24 lg:pb-8 lg:pt-20">
              <Router />
            </main>
            <BottomNav />
            <AdminToolbar />
          </div>
          <Toaster />
        </AdminModeProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
