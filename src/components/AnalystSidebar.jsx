import { Link, useNavigate } from "react-router-dom";
import useAuthContext from "../context/AuthContext";

/**
 * Dedicated navigation column for the Analyst Data panel — branding, user,
 * and account actions. Category browsing itself lives in the main content
 * area (folder drill-down), so this sidebar isn't a second, duplicate nav.
 *
 * Always visible on desktop (md+). Below that it's hidden unless opened as
 * a slide-in drawer via `mobileOpen`/`onMobileClose`, so "Back to dashboard"
 * and the rest stay reachable on small screens too.
 */
function SidebarContent({ user, onLogout, onNavigate }) {
  return (
    <>
      <div className="px-5 py-6 border-b border-white/5">
        <div className="flex items-center gap-2">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            className="size-5 text-amber-400 shrink-0"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M3 7.5A2.25 2.25 0 0 1 5.25 5.25h3.879a1.5 1.5 0 0 1 1.06.44l1.622 1.62a1.5 1.5 0 0 0 1.06.44H18.75A2.25 2.25 0 0 1 21 10v8.25A2.25 2.25 0 0 1 18.75 20.5H5.25A2.25 2.25 0 0 1 3 18.25V7.5Z"
            />
          </svg>
          <span className="text-zinc-100 font-medium tracking-tight">
            Analyst Data
          </span>
        </div>
        <p className="text-zinc-500 text-xs mt-1">Categorized saved searches</p>
      </div>

      <div className="flex-1" />

      <div className="px-3 py-4 border-t border-white/5 space-y-1">
        <Link
          to="/dashboard"
          onClick={onNavigate}
          className="flex items-center gap-2 px-3 py-2 rounded-md text-sm text-zinc-400 hover:text-zinc-100 hover:bg-white/5 transition-colors"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            className="size-4 shrink-0"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25"
            />
          </svg>
          Back to dashboard
        </Link>
        <button
          type="button"
          onClick={onLogout}
          className="w-full text-left flex items-center gap-2 px-3 py-2 rounded-md text-sm text-zinc-400 hover:text-red-400 hover:bg-red-500/10 transition-colors"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            className="size-4 shrink-0"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M8.25 9V5.25A2.25 2.25 0 0 1 10.5 3h6a2.25 2.25 0 0 1 2.25 2.25v13.5A2.25 2.25 0 0 1 16.5 21h-6a2.25 2.25 0 0 1-2.25-2.25V15M12 9l-3 3m0 0 3 3m-3-3h12.75"
            />
          </svg>
          Logout
        </button>
      </div>

      {user && (
        <div className="px-5 py-4 border-t border-white/5 flex items-center gap-2.5">
          <span className="w-8 h-8 rounded-full bg-amber-400/10 text-amber-400 text-sm font-medium flex items-center justify-center shrink-0">
            {(user.name || "?").charAt(0).toUpperCase()}
          </span>
          <div className="min-w-0">
            <p className="text-zinc-100 text-sm font-medium truncate">{user.name}</p>
            <p className="text-zinc-500 text-xs font-mono tabular-nums">
              Credits: {Number(user.credits ?? 0).toFixed(2)}
            </p>
          </div>
        </div>
      )}
    </>
  );
}

export default function AnalystSidebar({ mobileOpen = false, onMobileClose }) {
  const { user, logout } = useAuthContext();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <>
      <aside className="hidden md:flex md:flex-col w-60 shrink-0 bg-zinc-950/95 backdrop-blur-sm border-r border-white/5 min-h-screen sticky top-0 z-10">
        <SidebarContent user={user} onLogout={handleLogout} />
      </aside>

      {mobileOpen && (
        <div className="md:hidden">
          <div
            className="fixed inset-0 z-40 bg-black/60"
            onClick={onMobileClose}
          />
          <aside className="fixed inset-y-0 left-0 z-50 w-64 flex flex-col bg-zinc-950 border-r border-white/5">
            <div className="flex items-center justify-end px-3 pt-3">
              <button
                type="button"
                onClick={onMobileClose}
                className="text-zinc-400 hover:text-zinc-100 p-1"
                aria-label="Close menu"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  className="size-5"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <SidebarContent user={user} onLogout={handleLogout} onNavigate={onMobileClose} />
          </aside>
        </div>
      )}
    </>
  );
}
