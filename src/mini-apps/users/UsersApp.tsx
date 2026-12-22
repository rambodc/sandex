import { useEffect, useState, type FormEvent } from "react";
import { errorMessage } from "../../auth/access";
import { inviteUser, listUsers, updateManagedUser } from "../../api";
import { ASSIGNABLE_APP_IDS, MINI_APPS } from "../../portal/miniApps";
import type { MiniAppId, Profile, Role, Status } from "../../types";

export function UsersApp({ current }: { current: Profile }) {
  const [users, setUsers] = useState<Profile[]>([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [inviteLink, setInviteLink] = useState("");

  async function refresh() {
    try {
      setUsers(await listUsers());
      setError("");
    } catch (cause) {
      setError(errorMessage(cause));
    }
  }

  useEffect(() => {
    let active = true;
    listUsers()
      .then((next) => {
        if (active) {
          setUsers(next);
          setError("");
        }
      })
      .catch((cause) => {
        if (active) setError(errorMessage(cause));
      });
    return () => {
      active = false;
    };
  }, []);

  const pending = users.filter((user) => user.status === "pending");
  const others = users.filter((user) => user.status !== "pending");

  async function setStatus(user: Profile, status: Status) {
    if (user.uid === current.uid) {
      setError("You cannot change the status of your own account.");
      return;
    }
    setBusy(true);
    try {
      await updateManagedUser({
        uid: user.uid,
        role: user.role,
        status,
        allowedApps: user.allowedApps,
      });
      setMessage(status === "active" ? "Access approved." : "Account updated.");
      await refresh();
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setBusy(false);
    }
  }

  async function saveUser(event: FormEvent<HTMLFormElement>, user: Profile) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const role = String(data.get("role")) as Role;
    const status = String(data.get("status")) as Status;
    const allowedApps = ["profile", ...data.getAll("apps")] as MiniAppId[];
    if (user.uid === current.uid && (role !== "admin" || status !== "active")) {
      setError("You cannot demote or disable your own administrator account.");
      return;
    }
    setBusy(true);
    try {
      await updateManagedUser({
        uid: user.uid,
        role,
        status,
        allowedApps: role === "admin" ? ["profile", "users"] : allowedApps,
        name: String(data.get("name") || user.name),
      });
      setMessage("User updated.");
      await refresh();
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setBusy(false);
    }
  }

  async function invite(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setBusy(true);
    setInviteLink("");
    try {
      const result = await inviteUser({
        email: String(data.get("email")).trim().toLowerCase(),
        name: String(data.get("name")).trim(),
        role: String(data.get("role")) as Role,
        allowedApps: ["profile", ...data.getAll("apps")] as MiniAppId[],
      });
      setMessage(`Invitation created for ${result.email}.`);
      if (result.inviteLink) setInviteLink(result.inviteLink);
      form.reset();
      await refresh();
    } catch (cause) {
      setError(
        `${errorMessage(cause)} Inviting a new user needs Cloud Functions. Approval and profile edits still work from Firestore.`,
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="user-stack">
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
      {inviteLink && (
        <p className="notice">
          Password setup link: <a href={inviteLink}>{inviteLink}</a>
        </p>
      )}
      <section className="panel">
        <h2>Pending requests</h2>
        {pending.length === 0 && <p className="muted">No access requests waiting.</p>}
        {pending.map((user) => (
          <article className="user-card" key={user.uid}>
            <h3>{user.name || user.email}</h3>
            <p className="muted">{user.email}</p>
            <div className="user-actions">
              <button
                className="send"
                disabled={busy}
                onClick={() => void setStatus(user, "active")}
              >
                Approve
              </button>
              <button
                className="ghost"
                disabled={busy}
                onClick={() => void setStatus(user, "disabled")}
              >
                Reject
              </button>
            </div>
          </article>
        ))}
      </section>
      <section className="panel">
        <h2>Invite a user</h2>
        <form onSubmit={invite}>
          <div className="field">
            <label htmlFor="invite-name">Name</label>
            <input id="invite-name" name="name" required />
          </div>
          <div className="field">
            <label htmlFor="invite-email">Email</label>
            <input id="invite-email" name="email" type="email" required />
          </div>
          <div className="field">
            <label htmlFor="invite-role">Role</label>
            <select id="invite-role" name="role" defaultValue="staff">
              <option value="staff">Staff</option>
              <option value="admin">Administrator</option>
            </select>
          </div>
          <p className="muted">Profile is included for every active account. Users is granted by the administrator role.</p>
          <div className="checks">
            {ASSIGNABLE_APP_IDS.map((id) => (
              <label key={id}>
                <input type="checkbox" name="apps" value={id} />
                {MINI_APPS.find((app) => app.id === id)?.label}
              </label>
            ))}
          </div>
          <button className="send" disabled={busy}>
            Create invitation
          </button>
        </form>
      </section>
      <section className="panel">
        <h2>People</h2>
        {others.map((user) => (
          <form
            className="user-card"
            key={user.uid}
            onSubmit={(event) => void saveUser(event, user)}
          >
            <h3>{user.name || user.email}</h3>
            <p className="muted">{user.email}</p>
            <div className="field">
              <label htmlFor={`name-${user.uid}`}>Name</label>
              <input id={`name-${user.uid}`} name="name" defaultValue={user.name} />
            </div>
            <div className="field">
              <label htmlFor={`role-${user.uid}`}>Role</label>
              <select
                id={`role-${user.uid}`}
                name="role"
                defaultValue={user.role}
                disabled={user.uid === current.uid}
              >
                <option value="staff">Staff</option>
                <option value="admin">Administrator</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor={`status-${user.uid}`}>Status</label>
              <select
                id={`status-${user.uid}`}
                name="status"
                defaultValue={user.status}
                disabled={user.uid === current.uid}
              >
                <option value="pending">Pending</option>
                <option value="active">Active</option>
                <option value="disabled">Disabled</option>
              </select>
            </div>
            <div className="checks">
              {ASSIGNABLE_APP_IDS.map((id) => (
                <label key={id}>
                  <input
                    type="checkbox"
                    name="apps"
                    value={id}
                    defaultChecked={user.allowedApps.includes(id)}
                  />
                  {MINI_APPS.find((app) => app.id === id)?.label}
                </label>
              ))}
            </div>
            <button className="ghost" disabled={busy || user.uid === current.uid}>
              Save
            </button>
          </form>
        ))}
      </section>
    </div>
  );
}
