import { useState, type FormEvent } from "react";
import { sendPasswordResetEmail } from "firebase/auth";
import { getFirebaseAuth } from "../../firebase";
import { errorMessage } from "../../auth/access";
import { updateOwnProfile } from "../../profile";
import { MINI_APPS } from "../../portal/miniApps";
import type { Profile } from "../../types";

export function ProfileApp({
  profile,
  onUpdate,
}: {
  profile: Profile;
  onUpdate: (profile: Profile) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const data = new FormData(event.currentTarget);
    const next = {
      name: String(data.get("name") || ""),
      title: String(data.get("title") || ""),
      phone: String(data.get("phone") || ""),
      notes: String(data.get("notes") || ""),
    };
    try {
      await updateOwnProfile(profile.uid, next);
      onUpdate({ ...profile, ...next });
      setMessage("Your profile has been updated.");
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setBusy(false);
    }
  }

  async function resetPassword() {
    setError("");
    try {
      await sendPasswordResetEmail(getFirebaseAuth(), profile.email);
      setMessage("Password reset instructions are on their way.");
    } catch (cause) {
      setError(errorMessage(cause));
    }
  }

  const assigned = MINI_APPS.filter(
    (app) =>
      app.access === "everyone" ||
      (app.access === "admin" && profile.role === "admin") ||
      profile.allowedApps.includes(app.id),
  );

  return (
    <div className="user-stack">
      <section className="panel">
        <h2>Account</h2>
        <dl className="meta-list">
          <div>
            <dt>Email</dt>
            <dd>{profile.email}</dd>
          </div>
          <div>
            <dt>Role</dt>
            <dd>{profile.role === "admin" ? "Administrator" : "Staff"}</dd>
          </div>
          <div>
            <dt>Status</dt>
            <dd>{profile.status}</dd>
          </div>
          <div>
            <dt>Mini-apps</dt>
            <dd>{assigned.map((app) => app.label).join(", ")}</dd>
          </div>
        </dl>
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
        <form onSubmit={save}>
          <div className="field">
            <label htmlFor="name">Name</label>
            <input id="name" name="name" defaultValue={profile.name} maxLength={100} />
          </div>
          <div className="field">
            <label htmlFor="title">Title</label>
            <input id="title" name="title" defaultValue={profile.title} maxLength={100} />
          </div>
          <div className="field">
            <label htmlFor="phone">Phone</label>
            <input id="phone" name="phone" defaultValue={profile.phone} maxLength={40} />
          </div>
          <div className="field">
            <label htmlFor="notes">Notes</label>
            <textarea id="notes" name="notes" defaultValue={profile.notes} maxLength={2000} />
          </div>
          <button className="send" disabled={busy}>
            {busy ? "Saving…" : "Save changes"}
          </button>
        </form>
      </section>
      <section className="panel">
        <h2>Password</h2>
        <p className="muted">We will email a secure link to change your password.</p>
        <button className="ghost" type="button" onClick={() => void resetPassword()}>
          Send password reset
        </button>
      </section>
    </div>
  );
}
