import { Link } from "./Link";
import { useAuth } from "../auth/AuthContext";

export function LearnNav({ path }: { path: string }) {
  const { user } = useAuth();
  const portalTo = user ? "/portal" : "/signin";

  return (
    <header className="learn-bar">
      <Link to="/" className="learn-brand" aria-label="Sandex home">
        SANDEX
      </Link>
      <nav className="learn-nav" aria-label="Main navigation">
        <Link to="/" aria-current={path === "/" ? "page" : undefined}>
          Learn
        </Link>
        <Link
          to="/learn/chops"
          aria-current={path === "/learn/chops" ? "page" : undefined}
        >
          CHOPS
        </Link>
        <Link to={portalTo} className="learn-portal">
          Portal
        </Link>
      </nav>
    </header>
  );
}
