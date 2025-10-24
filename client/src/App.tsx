import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import Students from "./pages/Students";
import Parents from "./pages/Parents";
import Classes from "./pages/Classes";
import Enrollments from "./pages/Enrollments";
import Grades from "./pages/Grades";
import Attendance from "./pages/Attendance";
import Tuitions from "./pages/Tuitions";
import Reports from "./pages/Reports";
import Users from "./pages/Users";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/students" component={Students} />
      <Route path="/parents" component={Parents} />
      <Route path="/classes" component={Classes} />
      <Route path="/enrollments" component={Enrollments} />
      <Route path="/grades" component={Grades} />
      <Route path="/attendance" component={Attendance} />
      <Route path="/tuitions" component={Tuitions} />
      <Route path="/reports" component={Reports} />
      <Route path="/users" component={Users} />
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;

