import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import { Suspense, lazy } from "react";
import { Loader2 } from "lucide-react";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/react";

// Lazy-load all page components for code splitting
const Landing        = lazy(() => import("./pages/Landing"));
const Auth           = lazy(() => import("./pages/Auth"));
const VerifyEmail    = lazy(() => import("./pages/VerifyEmail"));
const ForgotPassword = lazy(() => import("./pages/ForgotPassword"));
const ResetPassword  = lazy(() => import("./pages/ResetPassword"));
const AcceptInvite   = lazy(() => import("./pages/AcceptInvite"));
const Account        = lazy(() => import("./pages/Account"));
const Dashboard      = lazy(() => import("./pages/Dashboard"));
const ContentCalendar= lazy(() => import("./pages/ContentCalendar"));
const CreatePost     = lazy(() => import("./pages/CreatePost"));
const ContentManager = lazy(() => import("./pages/ContentManager"));
const NotFound       = lazy(() => import("./pages/NotFound"));
const AnalyzeSite    = lazy(() => import("./pages/AnalyzeSite"));
const ContentPlan    = lazy(() => import("./pages/ContentPlan"));
const SerpAnalysis   = lazy(() => import("./pages/SerpAnalysis"));
const TodaysPost     = lazy(() => import("./pages/TodaysPost"));
const Admin          = lazy(() => import("./pages/Admin"));
const EditPost       = lazy(() => import("./pages/EditPost"));

// Settings pages
const OrgSettings    = lazy(() => import("./pages/settings/Organization"));
const MembersSettings= lazy(() => import("./pages/settings/TeamMembers"));
const SitesSettings  = lazy(() => import("./pages/settings/WordPressSites"));

const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center bg-background">
    <Loader2 className="h-8 w-8 animate-spin text-primary" />
  </div>
);

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      retry: (failureCount, error) => {
        if (error instanceof Error && error.message.match(/4\d\d/)) return false;
        return failureCount < 2;
      },
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: 0,
    },
  },
});

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Suspense fallback={<PageLoader />}>
            <Routes>
              {/* Public Routes */}
              <Route path="/"                 element={<Landing />} />
              <Route path="/auth"             element={<Auth />} />
              <Route path="/auth/callback"    element={<Auth />} />
              <Route path="/verify-email"     element={<VerifyEmail />} />
              <Route path="/forgot-password"  element={<ForgotPassword />} />
              <Route path="/reset-password"   element={<ResetPassword />} />
              <Route path="/invite/:token"    element={<AcceptInvite />} />

              {/* Protected Routes — require login */}
              <Route path="/get-started"      element={<ProtectedRoute><AnalyzeSite /></ProtectedRoute>} />
              <Route path="/dashboard"        element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
              <Route path="/profile"          element={<ProtectedRoute><Account /></ProtectedRoute>} />
              {/* Billing was merged into Profile/Account — keep old links/bookmarks working */}
              <Route path="/billing"          element={<Navigate to="/profile" replace />} />
              <Route path="/calendar"         element={<ProtectedRoute><ContentCalendar /></ProtectedRoute>} />
              <Route path="/create-post"      element={<ProtectedRoute><CreatePost /></ProtectedRoute>} />
              <Route path="/posts"            element={<ProtectedRoute><ContentManager /></ProtectedRoute>} />
              <Route path="/posts/:id/edit"   element={<ProtectedRoute><EditPost /></ProtectedRoute>} />
              <Route path="/content-plan"     element={<ProtectedRoute><ContentPlan /></ProtectedRoute>} />
              <Route path="/seo-analysis"     element={<ProtectedRoute><SerpAnalysis /></ProtectedRoute>} />
              <Route path="/todays-blog"      element={<ProtectedRoute><TodaysPost /></ProtectedRoute>} />

              {/* Settings — require login */}
              <Route path="/settings/organization" element={<ProtectedRoute><OrgSettings /></ProtectedRoute>} />
              <Route path="/settings/members"      element={<ProtectedRoute><MembersSettings /></ProtectedRoute>} />
              <Route path="/settings/sites"        element={<ProtectedRoute><SitesSettings /></ProtectedRoute>} />

              {/* Admin — require login + admin role */}
              <Route path="/admin"            element={<ProtectedRoute requireAdmin><Admin /></ProtectedRoute>} />

              <Route path="*"                 element={<NotFound />} />
            </Routes>
          </Suspense>
        </AuthProvider>
      </BrowserRouter>
      <Analytics />
      <SpeedInsights />
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
