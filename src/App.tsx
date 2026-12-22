import { useEffect, useState } from "react";
import { AuthProvider, useAuth } from "./auth/AuthContext";
import { currentPath } from "./nav";
import { Link } from "./components/Link";
import { PublicNav } from "./components/PublicNav";
import { HomePage } from "./pages/HomePage";
import { ApproachPage } from "./pages/ApproachPage";
import { ResearchPage } from "./pages/ResearchPage";
import { ContactPage } from "./pages/ContactPage";
import {
  AcceptInvitePage,
  ForgotPasswordPage,
  PendingPage,
  RequestAccessPage,
  SignInPage,
} from "./pages/AuthPages";
import { Portal } from "./portal/Portal";

function Routes() {
  const [path, setPath] = useState(currentPath);
  const { user, profile, loading, destination } = useAuth();

  useEffect(() => {
    const onPop = () => setPath(currentPath());
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  useEffect(() => {
    const titles: Record<string, string> = {
      "/": "Sandex — Subsurface heat, rethought.",
      "/approach": "Sandex — Approach",
      "/research": "Sandex — Research",
      "/contact": "Sandex — Contact",
      "/signin": "Sandex — Sign in",
      "/request-access": "Sandex — Request access",
      "/pending": "Sandex — Pending approval",
      "/forgot-password": "Sandex — Reset password",
      "/accept-invite": "Sandex — Set password",
      "/auth/action": "Sandex — Set password",
      "/portal": "Sandex — Workspace",
    };
    document.title = titles[path] || (path.startsWith("/portal") ? "Sandex — Workspace" : "Sandex");
    const robots = path.startsWith("/portal") ||
      ["/signin", "/request-access", "/pending", "/forgot-password", "/accept-invite", "/auth/action"].includes(path);
    let meta = document.querySelector('meta[name="robots"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.setAttribute("name", "robots");
      document.head.append(meta);
    }
    meta.setAttribute("content", robots ? "noindex,nofollow" : "index,follow");
  }, [path]);

  let view = path;
  if (!loading) {
    if (path === "/pending") {
      if (!user) view = "/signin";
      else if (profile?.status === "active") view = "/portal";
    }
    if (path.startsWith("/portal") && destination !== "/portal") view = destination;
  }

  useEffect(() => {
    if (view === path) return;
    history.replaceState({}, "", view);
  }, [path, view]);

  if (view === "/") return <HomePage />;
  if (view === "/approach") return <ApproachPage />;
  if (view === "/research") return <ResearchPage />;
  if (view === "/contact") return <ContactPage />;
  if (view === "/signin") return <SignInPage />;
  if (view === "/request-access") return <RequestAccessPage />;
  if (view === "/pending") return <PendingPage />;
  if (view === "/forgot-password") return <ForgotPasswordPage />;
  if (view === "/accept-invite" || view === "/auth/action") return <AcceptInvitePage />;
  if (view.startsWith("/portal")) return <Portal path={path.startsWith("/portal") ? path : "/portal"} />;
  return (
    <div className="stage">
      <PublicNav path={view} />
      <section className="copy">
        <h1>Page not found.</h1>
        <p className="lede">That address is not part of the Sandex site.</p>
        <Link className="action" to="/">
          Return home
        </Link>
      </section>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Routes />
    </AuthProvider>
  );
}
