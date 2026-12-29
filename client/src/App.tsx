import { metadata } from "./data/metadata";
import TourController from "./components/TourController";
import { lazy, Suspense, useEffect, useState } from "react";
import { Route, Switch, useLocation } from "wouter";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import PresentationController from "./components/PresentationController";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { MotionConfig } from "framer-motion";
const Home = lazy(() => import("./pages/Home")),
  Universe = lazy(() => import("./pages/Universe")),
  Scientists = lazy(() => import("./pages/Scientists")),
  ScientistDetail = lazy(() => import("./pages/ScientistDetail")),
  Timeline = lazy(() => import("./pages/Timeline")),
  GenderScience = lazy(() => import("./pages/GenderScience")),
  Laboratory = lazy(() => import("./pages/Laboratory")),
  Resources = lazy(() => import("./pages/Resources")),
  Community = lazy(() => import("./pages/Community")),
  Achievements = lazy(() => import("./pages/Achievements")),
  NotFound = lazy(() => import("./pages/NotFound"));
function Router() {
  const [location] = useLocation();
  const [gameEpoch, setGameEpoch] = useState(0);
  useEffect(() => {
    const reset = () => setGameEpoch(n => n + 1);
    window.addEventListener("ciencia-delas-new-group", reset);
    return () => window.removeEventListener("ciencia-delas-new-group", reset);
  }, []);
  useEffect(() => {
    window.scrollTo(0, 0);
    const page = metadata(location);
    document.title = page.title;
    document
      .querySelector("link[rel=canonical]")
      ?.setAttribute("href", page.url);
    document
      .querySelector("meta[name=description]")
      ?.setAttribute("content", page.description);
    for (const [name, value] of Object.entries(page)) {
      document
        .querySelector(`meta[property="og:${name}"]`)
        ?.setAttribute("content", value);
      document
        .querySelector(`meta[name="twitter:${name}"]`)
        ?.setAttribute("content", value);
    }
  }, [location]);
  return (
    <Suspense
      fallback={
        <div data-voice-loading="true" className="challenge-page" role="status">
          Carregando conteúdo…
        </div>
      }
    >
      <Switch>
        <Route path="/apresentacao">
          <div className="challenge-page" />
        </Route>
        <Route path="/" component={Home} />
        <Route path="/universo" component={Universe} />
        <Route path="/cientistas" component={Scientists} />
        <Route path="/cientistas/:slug" component={ScientistDetail} />
        <Route path="/linha-do-tempo" component={Timeline} />
        <Route path="/genero-e-ciencia" component={GenderScience} />
        <Route path="/desafios">
          <Laboratory key={gameEpoch} />
        </Route>
        <Route path="/laboratorio">
          <Laboratory key={gameEpoch} />
        </Route>
        <Route path="/quiz">
          <Laboratory key={gameEpoch} />
        </Route>
        <Route path="/conteudos" component={Resources} />
        <Route path="/comunidade" component={Community} />
        <Route path="/conquistas" component={Achievements} />
        <Route component={NotFound} />
      </Switch>
    </Suspense>
  );
}
export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="dark">
        <MotionConfig reducedMotion="user">
          <TooltipProvider>
            <Toaster />
            <Router />
            <TourController />
            <PresentationController />
          </TooltipProvider>
        </MotionConfig>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
