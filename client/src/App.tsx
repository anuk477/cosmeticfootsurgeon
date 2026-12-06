import { CookieConsentProvider } from "@/components/CookieConsent";
import { lazy, Suspense, useEffect } from "react";
import { Switch, Route, useLocation, Redirect, Router as WouterRouter } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider, useQuery } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Home from "@/pages/Home";
import About from "@/pages/About";
import Videos from "@/pages/Videos";
import Contact from "@/pages/Contact";
import Treatment from "@/pages/Treatment";
import Page from "@/pages/Page";
import NotFound from "@/pages/not-found";
const AdminLogin = lazy(() => import("@/pages/admin/Login"));
const AdminDashboard = lazy(() => import("@/pages/admin/Dashboard"));
const AdminTreatments = lazy(() => import("@/pages/admin/Treatments"));
const TreatmentEdit = lazy(() => import("@/pages/admin/TreatmentEdit"));
const AdminSettings = lazy(() => import("@/pages/admin/Settings"));
const AdminEnquiries = lazy(() => import("@/pages/admin/Enquiries"));
const AdminUsers = lazy(() => import("@/pages/admin/Users"));
const AdminPages = lazy(() => import("@/pages/admin/Pages"));
const AdminReviews = lazy(() => import("@/pages/admin/Reviews"));
const AdminVideos = lazy(() => import("@/pages/admin/Videos"));
const PageEdit = lazy(() => import("@/pages/admin/PageEdit"));
const AdminActivityLog = lazy(() => import("@/pages/admin/ActivityLog"));

function ScrollToTop() {
  const [location] = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [location]);
  return null;
}

/** Keeps <link rel="canonical"> in sync with the current route so Google
 *  consolidates duplicate URL variants onto the intended one. */
function CanonicalTag() {
  const [location] = useLocation();
  useEffect(() => {
    let el = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!el) {
      el = document.createElement("link");
      el.setAttribute("rel", "canonical");
      document.head.appendChild(el);
    }
    const path = location === "/" ? "/" : location.replace(/\/+$/, "");
    const configuredOrigin =
      document.head.querySelector<HTMLMetaElement>('meta[name="canonical-origin"]')?.content;
    const canonicalUrl = (configuredOrigin || window.location.origin) + path;
    el.setAttribute("href", canonicalUrl);
    document.head.querySelector<HTMLMetaElement>('meta[property="og:url"]')?.setAttribute("content", canonicalUrl);
  }, [location]);
  return null;
}

function ProtectedAdminRoute({ component: Component }: { component: React.ComponentType }) {
  const { data, isLoading, isError } = useQuery<any>({
    queryKey: ["/api/admin/me"],
    retry: false,
  });

  if (isLoading) return <div className="min-h-screen flex items-center justify-center text-muted-foreground">Loading...</div>;
  if (isError || !data) return <Redirect to="/admin/login" />;
  return <Component />;
}

function Router() {
  return (
    <>
      <ScrollToTop />
      <CanonicalTag />
      <Suspense fallback={<div role="status" className="flex min-h-[40vh] items-center justify-center text-muted-foreground">Loading page...</div>}>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/about" component={About} />
        <Route path="/videos" component={Videos} />
        <Route path="/contact" component={Contact} />
        <Route path="/treatment/flat-foot" component={NotFound} />
        <Route path="/treatment/fillers-for-feet" component={NotFound} />
        <Route path="/treatment/polydactyly" component={NotFound} />
        <Route path="/treatment/:id" component={Treatment} />

        <Route path="/admin/login" component={AdminLogin} />
        <Route path="/admin" component={() => <ProtectedAdminRoute component={AdminDashboard} />} />
        <Route path="/admin/treatments" component={() => <ProtectedAdminRoute component={AdminTreatments} />} />
        <Route path="/admin/treatments/:id" component={() => <ProtectedAdminRoute component={TreatmentEdit} />} />
        <Route path="/admin/pages" component={() => <ProtectedAdminRoute component={AdminPages} />} />
        <Route path="/admin/pages/:id" component={() => <ProtectedAdminRoute component={PageEdit} />} />
        <Route path="/admin/reviews" component={() => <ProtectedAdminRoute component={AdminReviews} />} />
        <Route path="/admin/videos" component={() => <ProtectedAdminRoute component={AdminVideos} />} />
        <Route path="/admin/settings" component={() => <ProtectedAdminRoute component={AdminSettings} />} />
        <Route path="/admin/enquiries" component={() => <ProtectedAdminRoute component={AdminEnquiries} />} />
        <Route path="/admin/users" component={() => <ProtectedAdminRoute component={AdminUsers} />} />
        <Route path="/admin/activity" component={() => <ProtectedAdminRoute component={AdminActivityLog} />} />

        {/* CMS custom pages: catch-all for single-segment slugs (must stay last) */}
        <Route path="/:slug" component={Page} />

        <Route component={NotFound} />
      </Switch>
      </Suspense>
    </>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
      <CookieConsentProvider>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
      </CookieConsentProvider>
      </WouterRouter>
    </QueryClientProvider>
  );
}

export default App;
