import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/hooks/use-theme";
import { AuthProvider, useAuth } from "@/hooks/use-auth";
import { AppLayout } from "@/components/layout";
import Dashboard from "@/pages/dashboard";
import Candidates from "@/pages/candidates";
import CandidateProfile from "@/pages/candidate-profile";
import Jobs from "@/pages/jobs";
import Interviews from "@/pages/interviews";
import AdvancedSearch from "@/pages/search";
import NotFound from "@/pages/not-found";
import Login from "@/pages/login";

const queryClient = new QueryClient();

function ProtectedRouter() {
  const { isLoggedIn } = useAuth();

  if (!isLoggedIn) {
    return <Login />;
  }

  return (
    <AppLayout>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/candidates" component={Candidates} />
        <Route path="/candidates/:id" component={CandidateProfile} />
        <Route path="/jobs" component={Jobs} />
        <Route path="/interviews" component={Interviews} />
        <Route path="/search" component={AdvancedSearch} />
        <Route component={NotFound} />
      </Switch>
    </AppLayout>
  );
}

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <QueryClientProvider client={queryClient}>
          <TooltipProvider>
            <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
              <ProtectedRouter />
            </WouterRouter>
            <Toaster />
          </TooltipProvider>
        </QueryClientProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
