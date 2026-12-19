import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import instance from "../api/axios";
import { DEVICE_ALERT_CLEAR_EVENT, DEVICE_ALERT_FOCUS_EVENT } from "../utils/deviceAlertEvents";

const POLL_INTERVAL_MS = 15000;
const SUPPRESSED_KEY = "device_alert_suppressed";

const readSuppressed = () => {
  try {
    const stored = JSON.parse(localStorage.getItem(SUPPRESSED_KEY));
    return Array.isArray(stored) ? stored : [];
  } catch {
    return [];
  }
};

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
  const [approvingId, setApprovingId] = useState(null);
  const [focusedId, setFocusedId] = useState(null);
  // Devices whose popup was closed. They stay hidden until the admin picks them from the bell.
  const [suppressed, setSuppressed] = useState(readSuppressed);
  const alertsRef = useRef([]);

  useEffect(() => {
    alertsRef.current = alerts;
  }, [alerts]);

  useEffect(() => {
    try {
      localStorage.setItem(SUPPRESSED_KEY, JSON.stringify(suppressed));
    } catch {
      // Storage can be unavailable; the popup still works for this session.
    }
  }, [suppressed]);

  const suppressDevices = useCallback((deviceIds) => {
    setSuppressed((prev) => [...new Set([...prev, ...deviceIds])]);
  }, []);

  // A user picked in the notification bell is shown again and comes first.
  useEffect(() => {
    const onFocus = (e) => {
      const picked = alertsRef.current.find((a) => a.id === e.detail);
      if (picked) {
        setSuppressed((prev) => prev.filter((id) => id !== picked.user_device_id));
      }
      setFocusedId(e.detail);
    };
    window.addEventListener(DEVICE_ALERT_FOCUS_EVENT, onFocus);
    return () => window.removeEventListener(DEVICE_ALERT_FOCUS_EVENT, onFocus);
  }, []);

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

  // "Clear all" in the bell closes every visible popup and dismisses those alerts on the server.
  useEffect(() => {
    const onClear = async () => {
      const current = alertsRef.current;
      suppressDevices(current.map((a) => a.user_device_id));
      await Promise.allSettled(current.map((a) => instance.post(`/api/admin/device-alerts/${a.id}/dismiss`)));
      fetchAlerts();
    };
    window.addEventListener(DEVICE_ALERT_CLEAR_EVENT, onClear);
    return () => window.removeEventListener(DEVICE_ALERT_CLEAR_EVENT, onClear);
  }, [fetchAlerts, suppressDevices]);

  const removeAlert = (id) => setAlerts((prev) => prev.filter((a) => a.id !== id));

  const approve = async (alert) => {
    setBusyId(alert.id);
    setApprovingId(alert.id);
    try {
      await instance.post(`/api/admin/device-alerts/${alert.id}/approve`);
      toast.success(`Approved ${alert.user?.name ?? "the user"}'s device.`);
      removeAlert(alert.id);
    } catch (e) {
      toast.error(e?.response?.data?.error ?? e?.response?.data?.message ?? "Could not approve this device.");
    } finally {
      setBusyId(null);
      setApprovingId(null);
    }
  };

  const keepStatus = async (alert) => {
    suppressDevices([alert.user_device_id]);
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

  // Closed popups stay hidden until the admin picks that user from the bell.
  const popupAlerts = alerts.filter((a) => !suppressed.includes(a.user_device_id));

  if (popupAlerts.length === 0) return null;

  const shownAlerts = focusedId
    ? [...popupAlerts.filter((a) => a.id === focusedId), ...popupAlerts.filter((a) => a.id !== focusedId)]
    : popupAlerts;

  return (
    <div className="fixed bottom-4 right-4 z-[9998] flex flex-col gap-3 w-[min(22rem,calc(100vw-2rem))]">
      {shownAlerts.slice(0, 3).map((alert) => {
        const isBlocked = alert.status === "blocked";
        const busy = busyId === alert.id;
        const approving = approvingId === alert.id;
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
                {alert.device?.label || alert.user_agent || "Unknown device"}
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
                className="flex-1 flex items-center justify-center gap-2 text-sm py-1.5 rounded-md bg-lime-400 font-semibold text-gray-900 hover:bg-lime-500 transition-colors disabled:opacity-50"
              >
                {approving && (
                  <span className="w-3.5 h-3.5 border-2 border-gray-900 border-t-transparent rounded-full animate-spin" />
                )}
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
