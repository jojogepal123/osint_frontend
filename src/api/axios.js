import axios from "axios";
import { toast } from "react-toastify";
import { v4 as uuidv4 } from "uuid";

let cachedDeviceId = null;

const getDeviceId = () => {
  if (cachedDeviceId) return cachedDeviceId;
  
  let deviceId = localStorage.getItem("device_id");
  if (!deviceId) {
    deviceId = uuidv4();
    localStorage.setItem("device_id", deviceId);
  }
  cachedDeviceId = deviceId;
  return deviceId;
};

const instance = axios.create({
  baseURL: import.meta.env.VITE_BASE_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
    "X-Device-ID": getDeviceId(),
  },
});

// Automatically attach Authorization token from localStorage
instance.interceptors.request.use((config) => {
  const token = localStorage.getItem("auth_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
let isRedirecting = false;

instance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && !isRedirecting) {
      isRedirecting = true;
      localStorage.removeItem("auth_token");
      localStorage.removeItem("token_expiry");
      toast.error("Session expired. Please log in again.");
      window.location.href = "/login";
    }

    // Login handles its own device responses (it needs the email for the
    // pending page), so the interceptor only covers requests made mid-session.
    const isLoginRequest = error.config?.url?.includes("/api/login");

    if (
      error.response?.status === 403 &&
      !isLoginRequest &&
      !isRedirecting &&
      (error.response?.data?.device_blocked === true || error.response?.data?.device_pending === true)
    ) {
      isRedirecting = true;
      localStorage.removeItem("auth_token");
      localStorage.removeItem("token_expiry");
      window.location.href = error.response.data.device_blocked ? "/device-blocked" : "/device-pending";
    }

    return Promise.reject(error);
  }
);

export default instance;
