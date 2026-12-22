import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import {
  confirmPasswordReset,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  verifyPasswordResetCode,
} from "firebase/auth";
import { firebaseConfigured, getFirebaseAuth } from "../firebase";
import { errorMessage } from "../auth/access";
import { useAuth } from "../auth/AuthContext";
import { createPendingProfile, readProfile } from "../profile";
import { bootstrapAdmin } from "../api";
import { Link } from "../components/Link";
import { PublicNav } from "../components/PublicNav";
import { SceneStage } from "../components/SceneStage";
import { navigate } from "../nav";

function AuthShell({
  path,
  title,
  lede,
  children,
}: {
  path: string;
  title: string;
  lede: string;
  children: ReactNode;
}) {
  return (
    <div className="stage stage-scroll">
      <SceneStage kind="ambient" />
      <PublicNav path={path} />
      <div className="auth-wrap">
        <section className="panel auth-card">
          <h1>{title}</h1>
          <p className="lede">{lede}</p>
          {children}
        </section>
      </div>
    </div>
  );
}

async function afterSignIn() {
  const auth = getFirebaseAuth();
  const user = auth.currentUser;
  if (!user) return;
  try {
    await bootstrapAdmin();
  } catch {
    // Functions may not be deployed yet. Firestore profile routing still works.
  }
  const profile = await readProfile(user.uid);
  if (!profile) {
    navigate("/request-access");
    return;
  }
  if (profile.status === "active") navigate("/portal");
  else navigate("/pending");
}

export function SignInPage() {
  const { configured } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const data = new FormData(event.currentTarget);
    try {
      if (!firebaseConfigured) throw new Error("Firebase is not configured");
      await signInWithEmailAndPassword(
        getFirebaseAuth(),
        String(data.get("email")).trim(),
        String(data.get("password")),
      );
      await afterSignIn();
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell
      path="/signin"
      title="Sign in"
      lede="Use the email and password for your Sandex workspace."
    >
      {!configured && (
        <p className="alert">
          Firebase is not configured in this environment yet. Public pages still
          work.
        </p>
      )}
      {error && (
        <p className="alert" role="alert">
          {error}
        </p>
      )}
      <form onSubmit={submit}>
        <div className="field">
          <label htmlFor="email">Email</label>
          <input id="email" name="email" type="email" required autoComplete="email" />
        </div>
        <div className="field">
          <label htmlFor="password">Password</label>
          <input
            id="password"
            name="password"
            type="password"
            required
            autoComplete="current-password"
          />
        </div>
        <button className="send" disabled={busy}>
          {busy ? "Please wait…" : "Sign in"}
        </button>
      </form>
      <div className="auth-links">
        <Link to="/forgot-password">Forgot password?</Link>
        <Link to="/request-access">Request access</Link>
      </div>
    </AuthShell>
  );
}

export function RequestAccessPage() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const data = new FormData(event.currentTarget);
    const email = String(data.get("email")).trim().toLowerCase();
    const password = String(data.get("password"));
    const name = String(data.get("name")).trim();
    try {
      if (!firebaseConfigured) throw new Error("Firebase is not configured");
      const credential = await createUserWithEmailAndPassword(
        getFirebaseAuth(),
        email,
        password,
      );
      await createPendingProfile({
        uid: credential.user.uid,
        email,
        name,
      });
      try {
        await bootstrapAdmin();
      } catch {
        // Bootstrap runs after Functions are available.
      }
      const profile = await readProfile(credential.user.uid);
      navigate(profile?.status === "active" ? "/portal" : "/pending");
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell
      path="/request-access"
      title="Request access"
      lede="Create an account. An administrator will review it before the workspace opens."
    >
      {error && (
        <p className="alert" role="alert">
          {error}
        </p>
      )}
      <form onSubmit={submit}>
        <div className="field">
          <label htmlFor="name">Name</label>
          <input id="name" name="name" type="text" required autoComplete="name" />
        </div>
        <div className="field">
          <label htmlFor="email">Email</label>
          <input id="email" name="email" type="email" required autoComplete="email" />
        </div>
        <div className="field">
          <label htmlFor="password">Password</label>
          <input
            id="password"
            name="password"
            type="password"
            required
            minLength={6}
            autoComplete="new-password"
          />
        </div>
        <button className="send" disabled={busy}>
          {busy ? "Please wait…" : "Create account"}
        </button>
      </form>
      <div className="auth-links">
        <Link to="/signin">Already have an account?</Link>
      </div>
    </AuthShell>
  );
}

export function PendingPage() {
  const { profile, refresh, logout, loading } = useAuth();
  const disabled = profile?.status === "disabled";

  return (
    <AuthShell
      path="/pending"
      title={disabled ? "Account disabled" : "Pending approval"}
      lede={
        disabled
          ? "This account is disabled. Contact a Sandex administrator if you need access restored."
          : "Your request is with a Sandex administrator. Refresh this page after you have been approved."
      }
    >
      {loading && <p className="notice">Checking your account…</p>}
      <div className="user-actions">
        <button className="send" type="button" onClick={() => void refresh()}>
          Refresh status
        </button>
        <button
          className="ghost"
          type="button"
          onClick={() => {
            void logout().then(() => navigate("/signin"));
          }}
        >
          Sign out
        </button>
      </div>
    </AuthShell>
  );
}

export function ForgotPasswordPage() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const email = String(new FormData(event.currentTarget).get("email")).trim();
    try {
      if (!firebaseConfigured) throw new Error("Firebase is not configured");
      await sendPasswordResetEmail(getFirebaseAuth(), email);
      setMessage("If this email has an account, reset instructions are on their way.");
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell
      path="/forgot-password"
      title="Reset password"
      lede="Enter your email and we will send a link to choose a new password."
    >
      {error && (
        <p className="alert" role="alert">
          {error}
        </p>
      )}
      {message && (
        <p className="notice" role="status">
          {message}
        </p>
      )}
      <form onSubmit={submit}>
        <div className="field">
          <label htmlFor="email">Email</label>
          <input id="email" name="email" type="email" required autoComplete="email" />
        </div>
        <button className="send" disabled={busy}>
          {busy ? "Please wait…" : "Send reset instructions"}
        </button>
      </form>
      <div className="auth-links">
        <Link to="/signin">Return to sign in</Link>
      </div>
    </AuthShell>
  );
}

export function AcceptInvitePage() {
  const [email, setEmail] = useState("");
  const [valid, setValid] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(
    firebaseConfigured ? "" : "Firebase is not configured in this environment yet.",
  );
  const code = new URLSearchParams(location.search).get("oobCode") || "";

  useEffect(() => {
    if (!firebaseConfigured) return;
    verifyPasswordResetCode(getFirebaseAuth(), code)
      .then((value) => {
        setEmail(value);
        setValid(true);
      })
      .catch((cause) => setError(errorMessage(cause)));
  }, [code]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const password = String(data.get("password"));
    if (password !== data.get("confirm")) {
      setError("The passwords do not match.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await confirmPasswordReset(getFirebaseAuth(), code, password);
      await signInWithEmailAndPassword(getFirebaseAuth(), email, password);
      await afterSignIn();
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell
      path="/accept-invite"
      title="Set your password"
      lede="Choose a password for your invited Sandex account."
    >
      {error && (
        <p className="alert" role="alert">
          {error}
        </p>
      )}
      {valid && <p className="notice">{email}</p>}
      {valid && (
        <form onSubmit={submit}>
          <div className="field">
            <label htmlFor="password">New password</label>
            <input
              id="password"
              name="password"
              type="password"
              required
              minLength={6}
              autoComplete="new-password"
            />
          </div>
          <div className="field">
            <label htmlFor="confirm">Confirm password</label>
            <input
              id="confirm"
              name="confirm"
              type="password"
              required
              minLength={6}
              autoComplete="new-password"
            />
          </div>
          <button className="send" disabled={busy}>
            {busy ? "Please wait…" : "Set password and continue"}
          </button>
        </form>
      )}
      <div className="auth-links">
        <Link to="/forgot-password">Request a new link</Link>
      </div>
    </AuthShell>
  );
}
