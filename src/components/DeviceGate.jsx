import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import instance from "../api/axios";
import DeviceBlocked from "../pages/DeviceBlocked";
import DeviceApprovalRequest from "../pages/DeviceApprovalRequest";

const CHECK_INTERVAL_MS = 60000;

// Checks this browser's device status before the site is shown. A pending or blocked device sees only
// the device page, on every URL. Approved devices and new visitors see the app unchanged.
// eslint-disable-next-line react/prop-types -- the project does not use prop-types, same as other wrappers
const DeviceGate = ({ children }) => {
  const [status, setStatus] = useState(null);
  const { pathname } = useLocation();

  // Re-checks on every route change, so a login that marks this device pending or blocked takes effect at once.
  useEffect(() => {
    let cancelled = false;

    const check = async () => {
      try {
        const { data } = await instance.get("/api/device-status");
        if (!cancelled) setStatus(data.status);
      } catch {
        // Keep the last known status; the next check retries.
      }
    };

    check();
    const id = setInterval(check, CHECK_INTERVAL_MS);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [pathname]);

  if (status === null) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <span className="w-8 h-8 border-2 border-lime-400 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (status === "blocked") return <DeviceBlocked />;
  if (status === "pending") return <DeviceApprovalRequest />;

  return children;
};

export default DeviceGate;
