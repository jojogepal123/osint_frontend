import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { toast } from "react-toastify";
import instance from "../api/axios";

const inputClass =
  "w-full bg-gray-900 border border-white/10 rounded-lg px-4 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-lime-500/50";

const DeviceApprovalRequest = () => {
  const location = useLocation();
  const [email, setEmail] = useState(location.state?.email ?? "");
  const [password, setPassword] = useState("");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sentMessage, setSentMessage] = useState(null);
  const [errors, setErrors] = useState({});

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setErrors({});
    try {
      const { data } = await instance.post("/api/device-access-request", {
        email,
        password,
        note,
      });
      setSentMessage(data.message);
      setPassword("");
    } catch (error) {
      if (error.response?.status === 422) {
        setErrors(error.response.data.errors ?? {});
      } else if (error.response?.status === 429) {
        toast.error("Too many requests. Please wait a few minutes and try again.");
      } else {
        toast.error(error.response?.data?.message ?? "Could not send the request. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-center items-center bg-blur text-white px-4 z-10">
      <div className="w-full max-w-md text-center mb-6">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          className="size-14 text-amber-300 mx-auto mb-4"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
          />
        </svg>
        <h1 className="text-2xl md:text-3xl font-bold mb-2">This device needs approval</h1>
        <p className="text-gray-400 text-sm">
          For your security, you can only sign in from devices an administrator has approved. Send a request
          and you&apos;ll get an email once it&apos;s approved.
        </p>
      </div>

      {sentMessage ? (
        <div className="w-full max-w-md bg-gray-900/70 border border-lime-300/30 rounded-xl p-6 text-center">
          <p className="text-gray-200 text-sm mb-6">{sentMessage}</p>
          <Link
            to="/login"
            className="inline-block px-4 py-2 bg-lime-400 font-semibold text-gray-900 rounded hover:bg-lime-500 transition-colors"
          >
            Back to login
          </Link>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="w-full max-w-md bg-gray-900/70 border border-white/10 rounded-xl p-6 space-y-4"
        >
          <div>
            <label htmlFor="device-email" className="block text-sm text-gray-400 mb-1">
              Email
            </label>
            <input
              id="device-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputClass}
              required
            />
            {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email[0]}</p>}
          </div>

          <div>
            <label htmlFor="device-password" className="block text-sm text-gray-400 mb-1">
              Password
            </label>
            <input
              id="device-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={inputClass}
              required
            />
            {errors.password && <p className="text-red-400 text-xs mt-1">{errors.password[0]}</p>}
          </div>

          <div>
            <label htmlFor="device-note" className="block text-sm text-gray-400 mb-1">
              Note for the administrator <span className="text-gray-600">(optional)</span>
            </label>
            <textarea
              id="device-note"
              rows={3}
              maxLength={500}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="For example: my new laptop"
              className={inputClass}
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2 bg-lime-400 font-semibold text-gray-900 rounded hover:bg-lime-500 transition-colors disabled:opacity-50"
          >
            {submitting ? "Sending request…" : "Request approval"}
          </button>

          <div className="text-center">
            <Link to="/login" className="text-sm text-gray-400 hover:text-lime-300 transition-colors">
              Back to login
            </Link>
          </div>
        </form>
      )}
    </div>
  );
};

export default DeviceApprovalRequest;
