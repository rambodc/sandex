import { Link } from "./Link";
import { useAuth } from "../auth/AuthContext";

export function PublicNav({ path }: { path: string }) {
  const { user } = useAuth();
  const dashboardTo = user ? "/portal" : "/signin";

  return (
    <header className="bar">
      <Link to="/" className="brand" aria-label="Sandex home">
        SANDEX
      </Link>
      <nav className="links" aria-label="Main navigation">
        <Link
          to={dashboardTo}
          className="dashboard-link"
          aria-current={path === dashboardTo ? "page" : undefined}
        >
          Dashboard
        </Link>
      </nav>
    </header>
  );
}
