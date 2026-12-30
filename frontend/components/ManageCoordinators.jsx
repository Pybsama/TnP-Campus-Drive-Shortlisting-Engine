import React from "react";
import { apiFetch } from "../api";
import Pagination from "./Pagination";

const empty = { username: "", fullName: "", email: "", password: "" };
export default function ManageCoordinators() {
  const [form, setForm] = React.useState(empty);
  const [page, setPage] = React.useState(1);
  const [revision, setRevision] = React.useState(0);
  const [data, setData] = React.useState(null);
  const [error, setError] = React.useState("");
  const [message, setMessage] = React.useState("");
  const [saving, setSaving] = React.useState(false);
  const [editing, setEditing] = React.useState(null);
  React.useEffect(() => {
    const controller = new AbortController();
    setData(null);
    apiFetch(`/admin/coordinators/api?page=${page}`, { signal: controller.signal, headers: { Accept: "application/json" }, cache: "no-store" })
      .then(async (response) => { const body = await response.json(); if (!response.ok) throw new Error(body.message || body.error || "Could not load coordinators."); return body; })
      .then((body) => { if (!controller.signal.aborted) setData(body); })
      .catch((err) => { if (!controller.signal.aborted) setError(err.message); });
    return () => controller.abort();
  }, [page, revision]);
  async function submit(event) {
    event.preventDefault(); setSaving(true); setError(""); setMessage("");
    try {
      const response = await apiFetch("/admin/coordinators/api", { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(form) });
      const body = await response.json();
      if (!response.ok) throw new Error(body.message || "Could not create coordinator.");
      setForm(empty); setMessage("Coordinator account created."); setPage(1); setRevision((n) => n + 1);
    } catch (err) { setError(err.message); } finally { setSaving(false); }
  }
  async function saveEdit(event) {
    event.preventDefault(); setSaving(true); setError(""); setMessage("");
    try {
      const { _id, fullName, username, email } = editing;
      const response = await apiFetch(`/admin/coordinators/api/${_id}`, { method: "PATCH", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify({ fullName, username, email }) });
      const body = await response.json();
      if (!response.ok) throw new Error(body.message || "Could not update coordinator.");
      setEditing(null); setMessage(body.message); setRevision((n) => n + 1);
    } catch (err) { setError(err.message); } finally { setSaving(false); }
  }
  async function remove(person) {
    if (!window.confirm(`Remove ${person.fullName || person.username}'s coordinator account? They will no longer be able to sign in.`)) return;
    setSaving(true); setError(""); setMessage("");
    try {
      const response = await apiFetch(`/admin/coordinators/api/${person._id}`, { method: "DELETE", headers: { Accept: "application/json" } });
      const body = await response.json();
      if (!response.ok) throw new Error(body.message || "Could not remove coordinator.");
      if (editing?._id === person._id) setEditing(null);
      setMessage(body.message);
      if (data.coordinators.length === 1 && page > 1) setPage(page - 1);
      else setRevision((n) => n + 1);
    } catch (err) { setError(err.message); } finally { setSaving(false); }
  }
  return <section className="card cf-admin-feedback">
    <div className="cf-feedback-panel-heading"><div><h1>Manage coordinators</h1><p>Add, view, update and remove TnP coordinator accounts.</p></div></div>
    <form className="p-6" onSubmit={submit}>
      <div className="feedback-grid">
        {[["fullName", "Full name", "text"], ["username", "Username", "text"], ["email", "PCCOE email", "email"], ["password", "Initial password", "password"]].map(([name, label, type]) => <label className="form-label" key={name}>{label}<input className="form-control" type={type} value={form[name]} onChange={(e) => setForm({ ...form, [name]: e.target.value })} minLength={name === "password" ? 8 : name === "username" ? 3 : undefined} maxLength={name === "password" ? 256 : 80} autoComplete={name === "password" ? "new-password" : "off"} required /></label>)}
      </div>
      <button className="btn btn-primary" disabled={saving} type="submit">{saving ? "Creating…" : "Add coordinator"}</button>
      {error && <p role="alert" className="text-danger mt-3">{error}</p>}
      {message && <p role="status" className="mt-3">{message}</p>}
    </form>
    <div className="cf-feedback-panel-heading"><h2>Coordinators</h2>{data && <span>{data.total} total</span>}</div>
    {!data && !error && <p className="cf-feedback-state" role="status">Loading coordinators…</p>}
    {data && !data.coordinators.length && <p className="cf-feedback-state">No coordinators yet.</p>}
    {data?.coordinators.map((person) => <article className="cf-feedback-entry" key={person._id}>
      {editing?._id === person._id ? <form onSubmit={saveEdit}>
        <div className="feedback-grid">{[["fullName", "Full name", "text"], ["username", "Username", "text"], ["email", "PCCOE email", "email"]].map(([name, label, type]) => <label className="form-label" key={name}>{label}<input className="form-control" type={type} value={editing[name] || ""} onChange={(event) => setEditing({ ...editing, [name]: event.target.value })} minLength={name === "username" ? 3 : undefined} maxLength={80} required /></label>)}</div>
        <div className="flex gap-2"><button className="btn btn-primary btn-sm" disabled={saving}>Save changes</button><button className="btn btn-outline-secondary btn-sm" type="button" disabled={saving} onClick={() => setEditing(null)}>Cancel</button></div>
      </form> : <div className="cf-feedback-entry-head"><div><strong>{person.fullName || person.username}</strong><span>{person.username} · {person.email}</span></div><div className="flex gap-2"><button type="button" className="btn btn-outline-primary btn-sm" disabled={saving} onClick={() => { setError(""); setMessage(""); setEditing(person); }}>Edit</button><button type="button" className="btn btn-outline-danger btn-sm" disabled={saving} onClick={() => remove(person)}>Remove</button></div></div>}
    </article>)}
    {data && <Pagination page={page} pages={Math.max(1, Math.ceil(data.total / data.limit))} onChange={setPage} label="Coordinator pages" />}
  </section>;
}
