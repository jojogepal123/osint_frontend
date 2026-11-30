import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import instance from "../api/axios";
import useAuthContext from "../context/AuthContext";
import AnalystSidebar from "../components/AnalystSidebar";
import AnalystResultModal from "../components/analyst/AnalystResultModal";

// Theme: a quiet graphite chrome with a single muted-amber accent reserved
// for the one thing that matters per screen (the open category, the primary
// row action, the user's identity) — distinct from both the app's dark/lime
// "Drashta" look and the earlier generic cyan-on-slate dashboard look.
// Navigation: categories are folders you drill into (breadcrumb); inside a
// folder the entries show as a dense, filterable data table.

const CATEGORIES = ["Analyst", "Business", "Individual", "Others"];

const TYPE_LABELS = {
  tel: "Phone",
  email: "Email",
  vehicle: "Vehicle",
  upi: "UPI",
  challan: "Challan",
  leak: "Leak",
  corporate: "Corporate",
  verification: "Verification",
  social: "Social",
};

const formatDate = (iso) => {
  if (!iso) return "-";
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return iso;
  }
};

const formatQuery = (query) => {
  if (query === null || query === undefined || query === "") return "-";
  if (typeof query !== "string") return String(query);
  const trimmed = query.trim();
  if (!trimmed.startsWith("[") && !trimmed.startsWith("{")) return query;
  try {
    const parsed = JSON.parse(trimmed);
    if (Array.isArray(parsed)) {
      const values = parsed
        .map((item) => {
          if (item === null || typeof item !== "object") return String(item);
          return item.value ?? item.query ?? null;
        })
        .filter((v) => v !== null && v !== "");
      if (values.length > 0) return values.join(", ");
    } else if (parsed && typeof parsed === "object") {
      const values = Object.values(parsed)
        .filter((v) => v !== null && v !== "" && v !== undefined)
        .map(String);
      if (values.length > 0) return values.join(", ");
    }
    return query;
  } catch {
    return query;
  }
};

const FolderIcon = () => (
  <div className="relative w-9 h-7 mx-auto mb-2">
    <span className="absolute -top-1.5 left-1 w-4 h-1.5 rounded-t bg-white/10" />
    <span className="absolute inset-0 rounded bg-white/5 border border-white/10" />
  </div>
);

const AnalystData = () => {
  const { user, logout } = useAuthContext();
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openCategory, setOpenCategory] = useState(null);
  const [search, setSearch] = useState("");
  const [selectedPublicId, setSelectedPublicId] = useState(null);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  useEffect(() => {
    if (user?.cms_role === "auditor") {
      navigate("/cms/cases", { replace: true });
    }
  }, [user, navigate]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    instance
      .get("/api/search-results")
      .then((res) => {
        if (cancelled) return;
        const list = Array.isArray(res.data) ? res.data : [];
        setItems(
          list
            .filter((q) => q.public_id && q.result && CATEGORIES.includes(q.category))
            .sort((a, b) => new Date(b.created_at) - new Date(a.created_at)),
        );
      })
      .catch((err) => {
        if (cancelled) return;
        toast.error(
          err.response?.data?.error || "Failed to load analyst data.",
        );
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const counts = useMemo(() => {
    const c = {};
    CATEGORIES.forEach((category) => {
      c[category] = items.filter((q) => q.category === category).length;
    });
    return c;
  }, [items]);

  const folderItems = useMemo(() => {
    if (!openCategory) return [];
    const inCategory = items.filter((q) => q.category === openCategory);
    if (!search.trim()) return inCategory;
    const needle = search.trim().toLowerCase();
    return inCategory.filter(
      (q) =>
        formatQuery(q.query).toLowerCase().includes(needle) ||
        (TYPE_LABELS[q.type] || q.type || "").toLowerCase().includes(needle),
    );
  }, [items, openCategory, search]);

  const handleMobileLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <div className="relative min-h-screen bg-zinc-950 flex text-zinc-300">
      <div className="relative z-[1] flex w-full">
        <AnalystSidebar
          mobileOpen={mobileSidebarOpen}
          onMobileClose={() => setMobileSidebarOpen(false)}
        />

        <div className="flex-1 min-w-0">
          <header className="bg-zinc-950/80 backdrop-blur-sm border-b border-white/5 px-4 sm:px-8 py-4 flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileSidebarOpen(true)}
                className="md:hidden text-zinc-400 hover:text-zinc-100 p-1 -ml-1"
                aria-label="Open menu"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  className="size-5"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5M3.75 17.25h16.5" />
                </svg>
              </button>
              <div>
                <h1 className="text-xl sm:text-2xl font-semibold text-zinc-100 tracking-tight">
                  Analyst Data
                </h1>
                <p className="text-zinc-500 text-xs mt-0.5">
                  Saved searches organized by the category chosen at save time.
                </p>
              </div>
            </div>
            {user && (
              <div className="relative flex items-center gap-3">
                <div className="hidden sm:block text-xs text-amber-400 font-mono tabular-nums bg-white/5 border border-white/10 rounded px-2 py-1.5">
                  Credits: {Number(user.credits ?? 0).toFixed(2)}
                </div>
                <button
                  type="button"
                  onClick={() => setUserMenuOpen((open) => !open)}
                  className="w-8 h-8 rounded-full bg-amber-400/10 text-amber-400 text-sm font-medium flex items-center justify-center shrink-0"
                >
                  {(user.name || "?").charAt(0).toUpperCase()}
                </button>

                {userMenuOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-10"
                      onClick={() => setUserMenuOpen(false)}
                    />
                    <div className="absolute right-0 top-10 z-20 w-44 bg-zinc-900 border border-white/10 rounded-lg shadow-xl py-1.5">
                      <div className="px-3 py-2 border-b border-white/5">
                        <p className="text-zinc-100 text-sm font-medium truncate">{user.name}</p>
                        <p className="text-zinc-500 text-xs truncate">{user.email}</p>
                        <p className="sm:hidden text-amber-400 text-xs font-mono tabular-nums mt-1">
                          Credits: {Number(user.credits ?? 0).toFixed(2)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleMobileLogout}
                        className="w-full text-left px-3 py-2 text-sm text-zinc-400 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                      >
                        Logout
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}
          </header>

          <div className="px-4 sm:px-8 py-6">
            <nav className="text-xs text-zinc-500 mb-5">
              <button
                type="button"
                onClick={() => setOpenCategory(null)}
                className={openCategory ? "hover:text-zinc-300 transition-colors" : "text-zinc-100 font-medium"}
              >
                Analyst Data
              </button>
              {openCategory && (
                <>
                  <span className="mx-1.5">/</span>
                  <span className="text-zinc-100 font-medium">{openCategory}</span>
                </>
              )}
            </nav>

            {loading ? (
              <div className="py-16 text-center text-zinc-500 text-sm">
                Loading analyst data...
              </div>
            ) : !openCategory ? (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {CATEGORIES.map((category) => (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setOpenCategory(category)}
                    className="bg-zinc-900/60 border border-white/5 hover:border-amber-400/30 rounded-xl p-5 text-center transition-colors"
                  >
                    <FolderIcon />
                    <div className="text-sm font-medium text-zinc-100">{category}</div>
                    <div className="text-xs text-zinc-500 mt-0.5 font-mono tabular-nums">
                      {counts[category] ?? 0} item{counts[category] === 1 ? "" : "s"}
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <div>
                <div className="flex flex-wrap gap-2 mb-4">
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search this category"
                    className="flex-1 min-w-[160px] bg-zinc-900/60 border border-white/5 focus:border-amber-400/30 rounded-md px-3 py-2 text-sm text-zinc-200 placeholder:text-zinc-600 outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setOpenCategory(null)}
                    className="text-sm font-medium text-zinc-400 hover:text-zinc-100 px-3 py-2"
                  >
                    ← Back
                  </button>
                </div>

                {folderItems.length === 0 ? (
                  <div className="py-16 text-center border-t border-white/5">
                    <p className="text-zinc-500 text-sm">
                      No saved searches in {openCategory} yet.
                    </p>
                  </div>
                ) : (
                  <div className="bg-zinc-900/60 border border-white/5 rounded-xl overflow-hidden">
                    <div className="overflow-x-auto custom-scrollbar2">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-white/5 text-left">
                            <th className="px-3 py-2 sm:px-4 sm:py-3 font-medium text-zinc-500 text-xs">
                              Type
                            </th>
                            <th className="px-3 py-2 sm:px-4 sm:py-3 font-medium text-zinc-500 text-xs">
                              Query
                            </th>
                            <th className="px-3 py-2 sm:px-4 sm:py-3 font-medium text-zinc-500 text-xs">
                              Saved on
                            </th>
                            <th className="px-3 py-2 sm:px-4 sm:py-3 font-medium text-zinc-500 text-xs text-right">
                              Action
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {folderItems.map((q) => (
                            <tr
                              key={q.id}
                              className="border-b border-white/[0.03] last:border-0 hover:bg-white/[0.03]"
                            >
                              <td className="px-3 py-2 sm:px-4 sm:py-3 text-zinc-400 text-xs">
                                {TYPE_LABELS[q.type] || q.type}
                              </td>
                              <td className="px-3 py-2 sm:px-4 sm:py-3 font-mono text-xs sm:text-sm text-zinc-200 break-all">
                                {formatQuery(q.query)}
                              </td>
                              <td className="px-3 py-2 sm:px-4 sm:py-3 text-zinc-500 whitespace-nowrap text-xs font-mono tabular-nums">
                                {formatDate(q.created_at)}
                              </td>
                              <td className="px-3 py-2 sm:px-4 sm:py-3 text-right">
                                <button
                                  type="button"
                                  onClick={() => setSelectedPublicId(q.public_id)}
                                  className="text-xs sm:text-sm font-medium text-amber-400 hover:text-amber-300"
                                >
                                  View
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <AnalystResultModal
        publicId={selectedPublicId}
        onClose={() => setSelectedPublicId(null)}
      />
    </div>
  );
};

export default AnalystData;
