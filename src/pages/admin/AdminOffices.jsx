import { useEffect, useState } from "react";
import instance from "../../api/axios";
import { toast } from "react-toastify";

export default function AdminOffices() {
  const [offices, setOffices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [showCreate, setShowCreate] = useState(false);
  const [createForm, setCreateForm] = useState({ name: "", city: "" });
  const [creating, setCreating] = useState(false);

  const [editOffice, setEditOffice] = useState(null);
  const [editForm, setEditForm] = useState({ name: "", city: "" });
  const [saving, setSaving] = useState(false);

  const fetchOffices = () => {
    setLoading(true);
    instance
      .get("/api/admin/offices")
      .then((r) => {
        setOffices(r.data);
        setError(null);
      })
      .catch((e) =>
        setError(e?.response?.data?.error ?? `Error ${e?.response?.status}`),
      )
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchOffices();
  }, []);

  const submitCreate = async () => {
    setCreating(true);
    try {
      await instance.post("/api/admin/offices", createForm);
      toast.success("Office created.");
      setShowCreate(false);
      setCreateForm({ name: "", city: "" });
      fetchOffices();
    } catch (e) {
      const errs = e?.response?.data?.errors;
      if (errs) {
        toast.error(Object.values(errs).flat().join(" "));
      } else {
        toast.error(e?.response?.data?.message ?? "Failed to create office.");
      }
    } finally {
      setCreating(false);
    }
  };

  const openEdit = (office) => {
    setEditOffice(office);
    setEditForm({ name: office.name, city: office.city });
  };

  const saveEdit = async () => {
    setSaving(true);
    try {
      await instance.put(`/api/admin/offices/${editOffice.id}`, editForm);
      toast.success("Office updated.");
      setEditOffice(null);
      fetchOffices();
    } catch (e) {
      toast.error(
        e?.response?.data?.error ?? e?.response?.data?.message ?? "Update failed.",
      );
    } finally {
      setSaving(false);
    }
  };

  const deleteOffice = async (office) => {
    if (!confirm(`Delete "${office.name}"? This cannot be undone.`)) return;
    try {
      await instance.delete(`/api/admin/offices/${office.id}`);
      toast.success("Office deleted.");
      fetchOffices();
    } catch (e) {
      toast.error(e?.response?.data?.error ?? "Delete failed.");
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="flex items-center justify-between mb-1 gap-3">
        <h1 className="text-xl sm:text-2xl font-bold text-white">Offices</h1>
        <button
          onClick={() => setShowCreate(true)}
          className="flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 rounded-lg bg-gradient-to-r from-lime-200 to-teal-700 text-gray-900 font-semibold text-xs sm:text-sm hover:opacity-90 transition-opacity shrink-0"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            className="w-4 h-4 shrink-0"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
          <span className="hidden xs:inline sm:inline">New Office</span>
          <span className="xs:hidden sm:hidden">New</span>
        </button>
      </div>
      <p className="text-gray-500 text-sm mb-5 sm:mb-6">
        Office groups users can be assigned to, each tied to the city it&rsquo;s established in.
      </p>

      {/* ── Desktop / Tablet table ── */}
      <div className="hidden sm:block bg-gray-900/60 border border-white/5 rounded-xl overflow-x-auto">
        <table className="w-full text-sm min-w-[480px]">
          <thead>
            <tr className="border-b border-white/5 text-gray-500 text-xs uppercase tracking-widest">
              <th className="text-left px-4 py-3">Office</th>
              <th className="text-left px-4 py-3">City</th>
              <th className="text-left px-4 py-3">Users</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={4} className="text-center py-10 text-gray-500">
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-4 h-4 border-2 border-lime-400 border-t-transparent rounded-full animate-spin" />
                    Loading…
                  </div>
                </td>
              </tr>
            ) : error ? (
              <tr>
                <td colSpan={4} className="text-center py-10 text-red-400">
                  {error}
                </td>
              </tr>
            ) : offices.length === 0 ? (
              <tr>
                <td colSpan={4} className="text-center py-10 text-gray-500">
                  No offices yet.
                </td>
              </tr>
            ) : (
              offices.map((o) => (
                <tr
                  key={o.id}
                  className="border-b border-white/5 hover:bg-white/[0.02] transition-colors"
                >
                  <td className="px-4 py-3 font-medium text-white">{o.name}</td>
                  <td className="px-4 py-3 text-gray-300">{o.city}</td>
                  <td className="px-4 py-3">
                    <span className="text-xs px-2 py-0.5 rounded-full border bg-lime-500/20 text-lime-300 border-lime-500/30">
                      {o.users_count}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1.5 justify-end">
                      <button
                        onClick={() => openEdit(o)}
                        className="text-xs px-2 sm:px-2.5 py-1 rounded-lg border border-white/10 text-gray-300 hover:text-white hover:border-lime-500/40 transition-colors"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => deleteOffice(o)}
                        disabled={o.users_count > 0}
                        title={
                          o.users_count > 0
                            ? "Reassign its users before deleting this office"
                            : undefined
                        }
                        className="text-xs px-2 sm:px-2.5 py-1 rounded-lg border border-red-500/30 text-red-400 hover:bg-red-500/10 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                      >
                        Del
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* ── Mobile card list ── */}
      <div className="sm:hidden space-y-3">
        {loading ? (
          <div className="flex items-center justify-center gap-2 py-10 text-gray-500 text-sm">
            <div className="w-4 h-4 border-2 border-lime-400 border-t-transparent rounded-full animate-spin" />
            Loading…
          </div>
        ) : error ? (
          <div className="text-center py-10 text-red-400 text-sm">{error}</div>
        ) : offices.length === 0 ? (
          <div className="text-center py-10 text-gray-500 text-sm">No offices yet.</div>
        ) : (
          offices.map((o) => (
            <div
              key={o.id}
              className="bg-gray-900/60 border border-white/5 rounded-xl p-4"
            >
              <div className="flex items-start justify-between gap-2 mb-3">
                <div className="min-w-0">
                  <div className="font-medium text-white text-sm">{o.name}</div>
                  <div className="text-gray-500 text-xs mt-0.5">{o.city}</div>
                </div>
                <span className="text-xs px-2 py-0.5 rounded-full border bg-lime-500/20 text-lime-300 border-lime-500/30 shrink-0">
                  {o.users_count} users
                </span>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => openEdit(o)}
                  className="flex-1 text-xs py-1.5 rounded-lg border border-white/10 text-gray-300 hover:text-white hover:border-lime-500/40 transition-colors"
                >
                  Edit
                </button>
                <button
                  onClick={() => deleteOffice(o)}
                  disabled={o.users_count > 0}
                  className="flex-1 text-xs py-1.5 rounded-lg border border-red-500/30 text-red-400 hover:bg-red-500/10 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* ── Create Office Modal ── */}
      {showCreate && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-gray-900 border border-white/10 rounded-t-2xl sm:rounded-2xl w-full sm:max-w-md max-h-[92vh] overflow-y-auto">
            <div className="sm:hidden flex justify-center pt-3 pb-1">
              <div className="w-10 h-1 bg-white/20 rounded-full" />
            </div>
            <div className="px-5 sm:px-6 py-4 sm:py-5">
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-white font-semibold text-lg">New Office</h2>
                <button
                  onClick={() => setShowCreate(false)}
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    className="w-5 h-5"
                  >
                    <path d="M18 6 6 18M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="text-gray-400 text-xs uppercase tracking-widest mb-1.5 block">
                    Office Name
                  </label>
                  <input
                    value={createForm.name}
                    onChange={(e) =>
                      setCreateForm({ ...createForm, name: e.target.value })
                    }
                    placeholder="e.g. Mumbai HQ"
                    className="w-full bg-gray-800 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-lime-500/50"
                  />
                </div>
                <div>
                  <label className="text-gray-400 text-xs uppercase tracking-widest mb-1.5 block">
                    City
                  </label>
                  <input
                    value={createForm.city}
                    onChange={(e) =>
                      setCreateForm({ ...createForm, city: e.target.value })
                    }
                    placeholder="e.g. Mumbai"
                    className="w-full bg-gray-800 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-lime-500/50"
                  />
                </div>
              </div>
              <div className="flex gap-3 mt-6">
                <button
                  onClick={submitCreate}
                  disabled={creating || !createForm.name || !createForm.city}
                  className="flex-1 py-2.5 rounded-lg bg-gradient-to-r from-lime-200 to-teal-700 text-gray-900 font-semibold text-sm disabled:opacity-60"
                >
                  {creating ? "Creating…" : "Create Office"}
                </button>
                <button
                  onClick={() => setShowCreate(false)}
                  className="flex-1 py-2.5 rounded-lg border border-white/10 text-gray-400 hover:text-white text-sm"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Edit Office Modal ── */}
      {editOffice && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-gray-900 border border-white/10 rounded-t-2xl sm:rounded-2xl w-full sm:max-w-md max-h-[92vh] overflow-y-auto">
            <div className="sm:hidden flex justify-center pt-3 pb-1">
              <div className="w-10 h-1 bg-white/20 rounded-full" />
            </div>
            <div className="px-5 sm:px-6 py-4 sm:py-5">
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-white font-semibold text-lg">Edit Office</h2>
                <button
                  onClick={() => setEditOffice(null)}
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    className="w-5 h-5"
                  >
                    <path d="M18 6 6 18M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="text-gray-400 text-xs uppercase tracking-widest mb-1.5 block">
                    Office Name
                  </label>
                  <input
                    value={editForm.name}
                    onChange={(e) =>
                      setEditForm({ ...editForm, name: e.target.value })
                    }
                    className="w-full bg-gray-800 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-lime-500/50"
                  />
                </div>
                <div>
                  <label className="text-gray-400 text-xs uppercase tracking-widest mb-1.5 block">
                    City
                  </label>
                  <input
                    value={editForm.city}
                    onChange={(e) =>
                      setEditForm({ ...editForm, city: e.target.value })
                    }
                    className="w-full bg-gray-800 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-lime-500/50"
                  />
                </div>
              </div>
              <div className="flex gap-3 mt-6">
                <button
                  onClick={saveEdit}
                  disabled={saving || !editForm.name || !editForm.city}
                  className="flex-1 py-2.5 rounded-lg bg-gradient-to-r from-lime-200 to-teal-700 text-gray-900 font-semibold text-sm disabled:opacity-60"
                >
                  {saving ? "Saving…" : "Save"}
                </button>
                <button
                  onClick={() => setEditOffice(null)}
                  className="flex-1 py-2.5 rounded-lg border border-white/10 text-gray-400 hover:text-white text-sm"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
