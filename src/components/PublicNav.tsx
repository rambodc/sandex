import { useState } from "react";
import { Menu, X } from "lucide-react";
import { Link } from "./Link";
import { useAuth } from "../auth/AuthContext";

const ITEMS = [
  ["Approach", "/approach"],
  ["Research", "/research"],
  ["Contact", "/contact"],
] as const;

export function PublicNav({ path }: { path: string }) {
  const [open, setOpen] = useState(false);
  const { user, destination } = useAuth();
  const accountTo = user ? destination : "/signin";
  const accountLabel = user ? "Workspace" : "Sign In";

  return (
    <header className="bar">
      <Link to="/" className="brand" aria-label="Sandex home">
        SANDEX
      </Link>
      <button
        className="menu-button"
        aria-expanded={open}
        aria-label={open ? "Close navigation" : "Open navigation"}
        onClick={() => setOpen((value) => !value)}
      >
        {open ? <X size={20} /> : <Menu size={20} />}
      </button>
      <nav className={`links${open ? " open" : ""}`} aria-label="Main navigation">
        {ITEMS.map(([label, to]) => (
          <Link
            key={to}
            to={to}
            aria-current={path === to ? "page" : undefined}
            onClick={() => setOpen(false)}
          >
            {label}
          </Link>
        ))}
        <Link to={accountTo} onClick={() => setOpen(false)}>
          {accountLabel}
        </Link>
      </nav>
    </header>
  );
}
