import { useCallback, useEffect, useState } from "react";
import { toast } from "react-toastify";
import instance from "../api/axios";

const POLL_INTERVAL_MS = 15000;

const formatTime = (iso) => {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return iso;
  }
};

const DeviceAlertPopup = () => {
  const [alerts, setAlerts] = useState([]);
  const [busyId, setBusyId] = useState(null);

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

  const removeAlert = (id) => setAlerts((prev) => prev.filter((a) => a.id !== id));

  const approve = async (alert) => {
    setBusyId(alert.id);
    try {
      await instance.post(`/api/admin/device-alerts/${alert.id}/approve`);
      toast.success(`Approved ${alert.user?.name ?? "the user"}'s device.`);
      removeAlert(alert.id);
    } catch (e) {
      toast.error(e?.response?.data?.error ?? e?.response?.data?.message ?? "Could not approve this device.");
    } finally {
      setBusyId(null);
    }
  };

  const keepStatus = async (alert) => {
    setBusyId(alert.id);
    try {
      await instance.post(`/api/admin/device-alerts/${alert.id}/dismiss`);
      removeAlert(alert.id);
    } catch (e) {
      toast.error(e?.response?.data?.message ?? "Could not dismiss this alert.");
    } finally {
      setBusyId(null);
    }
  };

  if (alerts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-[9998] flex flex-col gap-3 w-[min(22rem,calc(100vw-2rem))]">
      {alerts.slice(0, 3).map((alert) => {
        const isBlocked = alert.status === "blocked";
        const busy = busyId === alert.id;
        return (
          <div
            key={alert.id}
            role="alert"
            className="bg-gray-900 border border-white/10 rounded-xl shadow-2xl p-4 text-white"
          >
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-sm font-semibold">Device sign-in attempt</span>
              <div className="flex items-center gap-2">
                <span
                  className={`text-[11px] px-2 py-0.5 rounded-full border ${
                    isBlocked
                      ? "bg-red-500/20 text-red-300 border-red-500/30"
                      : "bg-yellow-500/20 text-yellow-300 border-yellow-500/30"
                  }`}
                >
                  {alert.status}
                </span>
                <button
                  type="button"
                  aria-label="Close notification"
                  title="Close"
                  disabled={busy}
                  onClick={() => keepStatus(alert)}
                  className="text-gray-400 hover:text-white transition-colors disabled:opacity-50 leading-none text-lg px-1"
                >
                  ×
                </button>
              </div>
            </div>

            <p className="text-sm text-gray-300">
              <span className="font-medium text-white">{alert.user?.name ?? "Unknown user"}</span>{" "}
              <span className="text-gray-500">{alert.user?.email}</span> tried to sign in from a device that is not
              approved.
            </p>

            <div className="mt-2 text-xs text-gray-500 space-y-0.5">
              <div className="truncate" title={alert.user_agent ?? ""}>
                {alert.user_agent || "Unknown device"}
              </div>
              <div className="font-mono">
                {alert.ip ?? "—"} · {formatTime(alert.created_at)}
              </div>
            </div>

            <p className="mt-3 text-xs text-gray-400">Approve this device?</p>
            <div className="mt-2 flex gap-2">
              <button
                type="button"
                disabled={busy}
                onClick={() => approve(alert)}
                className="flex-1 text-sm py-1.5 rounded-md bg-lime-400 font-semibold text-gray-900 hover:bg-lime-500 transition-colors disabled:opacity-50"
              >
                Yes, approve
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => keepStatus(alert)}
                className="flex-1 text-sm py-1.5 rounded-md border border-white/10 text-gray-300 hover:bg-white/5 transition-colors disabled:opacity-50"
              >
                No, keep {alert.status}
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default DeviceAlertPopup;
