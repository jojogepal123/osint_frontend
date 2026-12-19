import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import instance from "../../api/axios";
import { adminUrl } from "../../utils/adminPath";

const STATUS_COLORS = {
  pending: "bg-yellow-500/20 text-yellow-300 border-yellow-500/30",
  approved: "bg-green-500/20 text-green-300 border-green-500/30",
  blocked: "bg-red-500/20 text-red-300 border-red-500/30",
};

export default function AdminDevices() {
  const navigate = useNavigate();
  const [devices, setDevices] = useState([]);
  const [meta, setMeta] = useState({});
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  const fetchDevices = (silent = false) => {
    if (!silent) setLoading(true);
    const params = new URLSearchParams({ page });
    if (debouncedSearch) params.set("search", debouncedSearch);
    if (statusFilter) params.set("status", statusFilter);
    instance
      .get(`/api/admin/devices?${params}`)
      .then((r) => {
        setDevices(r.data.data);
        setMeta(r.data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    const id = setTimeout(() => setDebouncedSearch(search), 350);
    return () => clearTimeout(id);
  }, [search]);

  useEffect(() => {
    fetchDevices();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, debouncedSearch, statusFilter]);

  // Refresh silently so status changes (pending → approved, blocked, etc.) show without a page reload.
  useEffect(() => {
    const id = setInterval(() => fetchDevices(true), 15000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, debouncedSearch, statusFilter]);

  const updateStatus = async (device, status) => {
    setUpdatingId(device.id);
    try {
      await instance.put(`/api/admin/devices/${device.id}`, { status });
      toast.success(`Device ${status}.`);
      fetchDevices();
    } catch (e) {
      toast.error(e?.response?.data?.error ?? "Failed to update device");
    } finally {
      setUpdatingId(null);
    }
  };

  const revokeDevice = async (device) => {
    if (!window.confirm(`Remove this device for ${device.user?.email ?? "this user"}? They will need to verify it again to sign in from it.`)) {
      return;
    }
    setUpdatingId(device.id);
    try {
      await instance.delete(`/api/admin/devices/${device.id}`);
      toast.success("Device removed.");
      fetchDevices();
    } catch (e) {
      toast.error(e?.response?.data?.error ?? "Failed to remove device");
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <h1 className="text-xl sm:text-2xl font-bold text-white mb-1">Devices</h1>
      <p className="text-gray-500 text-sm mb-5 sm:mb-6">
        Devices that have attempted to sign in, across all users.
        {meta.total ? ` ${meta.total} total.` : ""}
      </p>

      <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 mb-5 sm:mb-6">
        <input
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Search by user name or email…"
          className="flex-1 bg-gray-900 border border-white/10 rounded-lg px-4 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-lime-500/50"
        />
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="bg-gray-900 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-lime-500/50 sm:w-44"
        >
          <option value="">All statuses</option>
          <option value="requested">Access requested</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="blocked">Blocked</option>
        </select>
      </div>

      <div className="hidden md:block bg-gray-900/60 border border-white/5 rounded-xl overflow-x-auto custom-scrollbar">
        <table className="w-full text-sm min-w-[700px]">
          <thead>
            <tr className="border-b border-white/5 text-gray-500 text-xs uppercase tracking-widest">
              <th className="text-left px-4 py-3">User</th>
              <th className="text-left px-4 py-3">Device</th>
              <th className="text-left px-4 py-3">Last IP</th>
              <th className="text-left px-4 py-3">Status</th>
              <th className="text-left px-4 py-3 w-36">Last seen</th>
              <th className="text-left px-4 py-3 w-56">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6} className="text-center py-10 text-gray-500">
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-4 h-4 border-2 border-lime-400 border-t-transparent rounded-full animate-spin" />
                    Loading…
                  </div>
                </td>
              </tr>
            ) : devices.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center py-10 text-gray-500">
                  No devices found.
                </td>
              </tr>
            ) : (
              devices.map((d) => (
                <tr key={d.id} className="border-b border-white/5 hover:bg-white/[0.02] transition-colors">
                  <td className="px-4 py-3">
                    {d.user ? (
                      <button
                        onClick={() => navigate(adminUrl(`/users/${d.user.id}`))}
                        className="text-left hover:text-lime-400 transition-colors"
                      >
                        <div className="text-gray-300 text-xs font-medium">{d.user.name}</div>
                        <div className="text-gray-500 text-xs">{d.user.email}</div>
                      </button>
                    ) : (
                      <span className="text-gray-600 text-xs">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-gray-400 text-xs max-w-[220px]">
                    <div className="truncate" title={d.user_agent ?? ""}>{d.label || "Unknown device"}</div>
                    {d.access_request_note && (
                      <div className="text-gray-500 mt-1 break-words">Note: {d.access_request_note}</div>
                    )}
                  </td>
                  <td className="px-4 py-3 text-gray-500 text-xs font-mono">{d.ip ?? "—"}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full border ${STATUS_COLORS[d.status] ?? "bg-white/5 text-gray-400 border-white/10"}`}>
                      {d.status}
                    </span>
                    {d.user?.is_admin && (
                      <div className="text-[11px] text-cyan-300 mt-1">Administrator, always approved</div>
                    )}
                    {d.access_requested_at && (
                      <div className="text-[11px] text-amber-300 mt-1">
                        Access requested {new Date(d.access_requested_at).toLocaleString()}
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3 text-gray-500 text-xs whitespace-nowrap">
                    {d.last_seen_at ? new Date(d.last_seen_at).toLocaleString() : "—"}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      {updatingId === d.id ? (
                        <div className="w-4 h-4 border-2 border-lime-400 border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <>
                          {(d.status !== "approved" || d.user?.is_admin) && (
                            <button
                              disabled={d.user?.is_admin}
                              title={d.user?.is_admin ? "Administrator devices are always approved" : undefined}
                              onClick={() => updateStatus(d, "approved")}
                              className="text-xs px-2 py-1 rounded border border-green-500/30 text-green-300 hover:bg-green-500/10 transition-colors disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent"
                            >
                              Approve
                            </button>
                          )}
                          {(d.status !== "blocked" || d.user?.is_admin) && (
                            <button
                              disabled={d.user?.is_admin}
                              title={d.user?.is_admin ? "Administrator devices are always approved" : undefined}
                              onClick={() => updateStatus(d, "blocked")}
                              className="text-xs px-2 py-1 rounded border border-red-500/30 text-red-300 hover:bg-red-500/10 transition-colors disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent"
                            >
                              Block
                            </button>
                          )}
                          <button
                            disabled={d.user?.is_admin}
                            title={d.user?.is_admin ? "Administrator devices are always approved" : undefined}
                            onClick={() => revokeDevice(d)}
                            className="text-xs px-2 py-1 rounded border border-white/10 text-gray-400 hover:bg-white/5 transition-colors disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent"
                          >
                            Remove
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="md:hidden space-y-3">
        {loading ? (
          <div className="flex items-center justify-center gap-2 py-10 text-gray-500 text-sm">
            <div className="w-4 h-4 border-2 border-lime-400 border-t-transparent rounded-full animate-spin" />
            Loading…
          </div>
        ) : devices.length === 0 ? (
          <div className="text-center py-10 text-gray-500 text-sm">No devices found.</div>
        ) : (
          devices.map((d) => (
            <div key={d.id} className="bg-gray-900/60 border border-white/5 rounded-xl p-4">
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className={`text-xs px-2 py-0.5 rounded-full border ${STATUS_COLORS[d.status] ?? "bg-white/5 text-gray-400 border-white/10"}`}>
                  {d.status}
                </span>
                <span className="text-gray-600 text-xs">
                  {d.last_seen_at ? new Date(d.last_seen_at).toLocaleString() : "—"}
                </span>
              </div>
              {d.user ? (
                <button
                  onClick={() => navigate(adminUrl(`/users/${d.user.id}`))}
                  className="text-left text-gray-300 text-sm font-medium hover:text-lime-400 transition-colors block mb-1"
                >
                  {d.user.name} · <span className="text-gray-500">{d.user.email}</span>
                </button>
              ) : (
                <div className="text-gray-600 text-sm mb-1">Unknown user</div>
              )}
              <div className="text-gray-500 text-xs truncate mb-1" title={d.user_agent ?? ""}>
                {d.label || "Unknown device"}
              </div>
              <div className="text-gray-600 text-xs font-mono mb-3">{d.ip ?? "—"}</div>
              <div className="flex items-center gap-2 flex-wrap">
                {updatingId === d.id ? (
                  <div className="w-4 h-4 border-2 border-lime-400 border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    {(d.status !== "approved" || d.user?.is_admin) && (
                      <button
                        disabled={d.user?.is_admin}
                        onClick={() => updateStatus(d, "approved")}
                        className="text-xs px-3 py-1.5 rounded border border-green-500/30 text-green-300 hover:bg-green-500/10 transition-colors disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent"
                      >
                        Approve
                      </button>
                    )}
                    {(d.status !== "blocked" || d.user?.is_admin) && (
                      <button
                        disabled={d.user?.is_admin}
                        onClick={() => updateStatus(d, "blocked")}
                        className="text-xs px-3 py-1.5 rounded border border-red-500/30 text-red-300 hover:bg-red-500/10 transition-colors disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent"
                      >
                        Block
                      </button>
                    )}
                    <button
                      disabled={d.user?.is_admin}
                      onClick={() => revokeDevice(d)}
                      className="text-xs px-3 py-1.5 rounded border border-white/10 text-gray-400 hover:bg-white/5 transition-colors disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent"
                    >
                      Remove
                    </button>
                  </>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {meta.last_page > 1 && (
        <div className="flex items-center justify-between mt-4 text-sm text-gray-500 flex-wrap gap-2">
          <span className="text-xs">
            Page {meta.current_page} of {meta.last_page} · {meta.total} total
          </span>
          <div className="flex gap-2">
            <button
              disabled={page === 1}
              onClick={() => setPage((p) => p - 1)}
              className="px-3 py-1.5 rounded-lg border border-white/10 disabled:opacity-40 hover:bg-white/5 transition-colors text-sm"
            >
              Prev
            </button>
            <button
              disabled={page === meta.last_page}
              onClick={() => setPage((p) => p + 1)}
              className="px-3 py-1.5 rounded-lg border border-white/10 disabled:opacity-40 hover:bg-white/5 transition-colors text-sm"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
