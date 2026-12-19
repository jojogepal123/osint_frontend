import { useCallback, useEffect, useRef, useState } from "react";
import instance from "../api/axios";
import { DEVICE_ALERT_CLEAR_EVENT, DEVICE_ALERT_FOCUS_EVENT } from "../utils/deviceAlertEvents";

const POLL_INTERVAL_MS = 15000;

const formatTime = (iso) => {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return iso;
  }
};

const AdminNotificationBell = () => {
  const [alerts, setAlerts] = useState([]);
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);

  const fetchAlerts = useCallback(async () => {
    try {
      const { data } = await instance.get("/api/admin/device-alerts");
      setAlerts(data.alerts ?? []);
    } catch {
      // Polling failures are silent; the next tick retries.
    }
  }, []);

  useEffect(() => {
    fetchAlerts();
    const id = setInterval(fetchAlerts, POLL_INTERVAL_MS);
    return () => clearInterval(id);
  }, [fetchAlerts]);

  // Close the dropdown when clicking anywhere outside it.
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e) => {
      if (!rootRef.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [open]);

  const userCount = new Set(alerts.map((a) => a.user_id)).size;

  const selectAlert = (alert) => {
    window.dispatchEvent(new CustomEvent(DEVICE_ALERT_FOCUS_EVENT, { detail: alert.id }));
    setOpen(false);
  };

  const clearAll = () => {
    window.dispatchEvent(new Event(DEVICE_ALERT_CLEAR_EVENT));
    setOpen(false);
  };

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={`Login attempts: ${userCount} users`}
        className="relative p-1.5 rounded-lg text-gray-300 hover:bg-white/10 hover:text-white transition-colors"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className="w-5 h-5"
        >
          <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
          <path d="M13.73 21a2 2 0 0 1-3.46 0" />
        </svg>
        {userCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-[11px] font-bold text-white flex items-center justify-center">
            {userCount}
          </span>
        )}
      </button>

      {open && (
        <div className="fixed inset-x-3 top-16 lg:absolute lg:inset-x-auto lg:left-0 lg:top-full lg:mt-2 lg:w-80 bg-gray-900 border border-white/10 rounded-xl shadow-2xl z-50 overflow-hidden">
          <div className="px-4 py-3 border-b border-white/5 flex items-center justify-between">
            <span className="text-sm font-semibold text-white">Login attempts</span>
            <div className="flex items-center gap-3">
              <span className="text-xs text-gray-400">{userCount} {userCount === 1 ? "user" : "users"}</span>
              <button
                type="button"
                onClick={clearAll}
                disabled={alerts.length === 0}
                className="text-xs text-lime-300 hover:text-lime-200 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                Clear all
              </button>
            </div>
          </div>

          {alerts.length === 0 ? (
            <p className="px-4 py-6 text-sm text-gray-500 text-center">
              No users waiting for approval.
            </p>
          ) : (
            <ul className="max-h-80 overflow-y-auto divide-y divide-white/5">
              {alerts.map((alert) => (
                <li key={alert.id}>
                  <button
                    type="button"
                    onClick={() => selectAlert(alert)}
                    className="w-full text-left px-4 py-3 hover:bg-white/5 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-medium text-white truncate">
                        {alert.user?.name ?? "Unknown user"}
                      </span>
                      <span
                        className={`text-[11px] px-2 py-0.5 rounded-full border shrink-0 ${
                          alert.status === "blocked"
                            ? "bg-red-500/20 text-red-300 border-red-500/30"
                            : "bg-yellow-500/20 text-yellow-300 border-yellow-500/30"
                        }`}
                      >
                        {alert.status}
                      </span>
                    </div>
                    <div className="text-xs text-gray-500 truncate">{alert.user?.email}</div>
                    <div className="text-xs text-gray-500 truncate">
                      {alert.device?.label || alert.user_agent || "Unknown device"}
                    </div>
                    <div className="text-[11px] text-gray-600 font-mono mt-0.5">
                      {alert.ip ?? "—"} · {formatTime(alert.created_at)}
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
};

export default AdminNotificationBell;
