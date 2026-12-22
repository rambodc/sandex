import { useAuth } from "../auth/AuthContext";
import { Link } from "../components/Link";
import { PublicNav } from "../components/PublicNav";
import { SceneStage } from "../components/SceneStage";
import { ProfileApp } from "../mini-apps/profile/ProfileApp";
import { UsersApp } from "../mini-apps/users/UsersApp";
import { canOpenApp, MINI_APPS, visibleMiniApps } from "./miniApps";
import { navigate } from "../nav";
export function Portal({ path }: { path: string }) {
  const { user, profile, loading, logout, refresh } = useAuth();

  if (loading) {
    return (
      <div className="stage">
        <PublicNav path={path} />
        <div className="auth-wrap">
          <p className="notice">Opening the workspace…</p>
        </div>
      </div>
    );
  }

  if (!user) {
    navigate("/signin");
    return null;
  }

  if (!profile || profile.status !== "active") {
    navigate("/pending");
    return null;
  }

  const app = MINI_APPS.find((item) => item.path === path);
  const launcher = path === "/portal";

  return (
    <div className="stage stage-scroll portal-shell">
      <SceneStage kind="ambient" />
      <header className="bar">
        <Link to="/portal" className="brand">
          SANDEX
        </Link>
        <nav className="links" aria-label="Workspace">
          {!launcher && <Link to="/portal">Mini-apps</Link>}
          {profile.photoURL ? (
            <img className="avatar avatar-header" src={profile.photoURL} alt="" />
          ) : (
            <span className="avatar avatar-header avatar-fallback" aria-hidden="true">
              {(profile.name || profile.email).slice(0, 1).toUpperCase()}
            </span>
          )}
          <button
            className="ghost"
            type="button"
            onClick={() => {
              void logout().then(() => navigate("/signin"));
            }}
          >
            Sign out
          </button>
        </nav>
      </header>
      <main className="portal-main">
        {launcher ? (
          <>
            <h1>
              Your tools,
              <br />
              in one place.
            </h1>
            <p className="lede">
              Welcome back{profile.name ? `, ${profile.name.split(" ")[0]}` : ""}.
              Choose a mini-app to continue.
            </p>
            <section className="app-list" aria-label="Your mini apps">
              {visibleMiniApps(profile).map((item) => (
                <Link key={item.id} to={item.path} className="app-tile">
                  <item.icon size={28} strokeWidth={1.4} />
                  <div>
                    <h2>{item.label}</h2>
                    <p>{item.description}</p>
                  </div>
                  <span className="action">Open</span>
                </Link>
              ))}
            </section>
          </>
        ) : (
          <>
            <h1>{app?.label || "App not found"}</h1>
            <p className="lede">
              {app?.description || "Return to the launcher to choose an available tool."}
            </p>
            {!app || !canOpenApp(profile, app.id) ? (
              <p className="alert">This app is not available to your account.</p>
            ) : app.id === "profile" ? (
              <ProfileApp
                profile={profile}
                onUpdate={() => {
                  void refresh();
                }}
              />
            ) : (
              <UsersApp current={profile} />
            )}
          </>
        )}
      </main>
    </div>
  );
}
