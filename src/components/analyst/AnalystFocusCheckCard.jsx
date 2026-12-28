/* eslint-disable react/prop-types */
import { useMemo, useState } from "react";
import {
  FaSearch,
  FaGlobe,
  FaMicrosoft,
  FaYahoo,
  FaApple,
  FaEnvelope,
  FaPhone,
  FaChevronDown,
} from "react-icons/fa";
import {
  SiFacebook,
  SiInstagram,
  SiGoogle,
  SiZoho,
  SiNetflix,
  SiGoodreads,
  SiPinetwork,
  SiSpotify,
  SiPaypal,
  SiAmazon,
  SiX,
  SiLinkedin,
} from "react-icons/si";

// Re-themed copy of components/cards/FocusCheckCard.jsx for the Analyst
// panel (dark zinc / amber theme instead of the live results page's
// lime/green one). `data` is always an already-finished saved job snapshot
// here (no polling), so there is no "Checking..." loading state to render.

const PLATFORM_ICONS = {
  Facebook: { icon: SiFacebook, color: "#1877F2" },
  Instagram: { icon: SiInstagram, color: "#E4405F" },
  Microsoft: { icon: FaMicrosoft, color: "#00A4EF" },
  Zoho: { icon: SiZoho, color: "#C8202F" },
  Google: { icon: SiGoogle, color: "#4285F4" },
  Yahoo: { icon: FaYahoo, color: "#6001D2" },
  "Apple ID": { icon: FaApple, color: "#A2AAAD" },
  "Outlook / Hotmail / Live": { icon: FaEnvelope, color: "#0078D4" },
  Netflix: { icon: SiNetflix, color: "#E50914" },
  Goodreads: { icon: SiGoodreads, color: "#EFEDE3" },
  "Pi Network": { icon: SiPinetwork, color: "#F6A623" },
  Spotify: { icon: SiSpotify, color: "#1DB954" },
  "Web / Google": { icon: FaSearch, color: "#4285F4" },
  "Caller ID": { icon: FaPhone, color: "#9CA3AF" },
  PayPal: { icon: SiPaypal, color: "#00457C" },
  Amazon: { icon: SiAmazon, color: "#FF9900" },
  X: { icon: SiX, color: "#E5E7EB" },
  LinkedIn: { icon: SiLinkedin, color: "#0A66C2" },
};

const platformIcon = (name) => PLATFORM_ICONS[name] || { icon: FaGlobe, color: "#9CA3AF" };

export const AnalystFocusCheckCard = ({ data }) => {
  const [expanded, setExpanded] = useState(() => new Set());

  const toggle = (platform) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(platform)) next.delete(platform);
      else next.add(platform);
      return next;
    });
  };

  const entries = useMemo(() => {
    const results = data?.results || {};
    return Object.entries(results)
      .map(([platform, r]) => ({ platform, ...r }))
      .filter((e) => e.status === "exists")
      .sort((a, b) => a.platform.localeCompare(b.platform));
  }, [data]);

  const allExpanded =
    entries.length > 0 && entries.every((e) => expanded.has(e.platform));

  const toggleAll = () => {
    setExpanded(allExpanded ? new Set() : new Set(entries.map((e) => e.platform)));
  };

  if (!data) return null;

  return (
    <div className="w-full mt-4 p-4 bg-zinc-900/60 border border-white/5 rounded-xl">
      <div className="flex items-center justify-between flex-wrap gap-3 mb-4">
        <div className="flex items-center gap-3">
          <FaSearch className="text-amber-400 w-4 h-4" />
          <h2 className="text-zinc-100 text-base font-semibold">
            Digital Footprint — Account Discovery
          </h2>
        </div>
        <div className="flex items-center gap-3">
          {typeof data.total === "number" && (
            <span className="text-xs text-zinc-400">
              {data.done ?? entries.length}/{data.total} platforms checked
              {data.elapsed ? ` · ${data.elapsed}s` : ""}
            </span>
          )}
          {entries.length > 0 && (
            <button
              type="button"
              onClick={toggleAll}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-amber-400/10 border border-amber-400/30 text-amber-400 hover:bg-amber-400/20 transition-colors"
            >
              {allExpanded ? "Collapse all" : "Expand all"}
              <FaChevronDown
                className={`w-3 h-3 transition-transform ${allExpanded ? "rotate-180" : ""}`}
              />
            </button>
          )}
        </div>
      </div>

      {entries.length === 0 && (
        <p className="text-zinc-400 text-sm py-6 text-center">
          No accounts found on any checked platform.
        </p>
      )}

      {entries.length > 0 && (
        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 items-start">
          {entries.map((entry) => {
            const { icon: Icon, color } = platformIcon(entry.platform);
            const isOpen = expanded.has(entry.platform);

            return (
              <li
                key={entry.platform}
                className="rounded-lg border border-white/5 bg-white/[0.02] overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => toggle(entry.platform)}
                  aria-expanded={isOpen}
                  className="w-full flex items-center gap-3 p-3 text-left hover:bg-white/[0.03] transition-colors"
                >
                  <span
                    className="flex items-center justify-center w-9 h-9 rounded-full shrink-0 bg-zinc-950/60"
                    style={{ color }}
                  >
                    <Icon className="w-4 h-4" />
                  </span>
                  <span className="font-semibold text-zinc-100 truncate flex-1">
                    {entry.platform}
                  </span>
                  <FaChevronDown
                    className={`w-3 h-3 text-zinc-500 shrink-0 transition-transform ${isOpen ? "rotate-180" : ""}`}
                  />
                </button>

                {isOpen && (
                  <div className="px-3 pb-3 flex flex-col gap-2 border-t border-white/5 pt-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-zinc-400">Status</span>
                      <span className="text-amber-400 font-medium">Registered</span>
                    </div>
                    {typeof entry.certain === "boolean" && (
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-zinc-400">Signal</span>
                        <span className="text-zinc-300">
                          {entry.certain ? "Certain" : "Weak (generic recovery flow)"}
                        </span>
                      </div>
                    )}
                    {Array.isArray(entry.masked) && entry.masked.length > 0 && (
                      <div className="flex flex-col gap-0.5">
                        <span className="text-xs text-zinc-400">Masked hint</span>
                        <span className="text-xs text-zinc-200 break-words">
                          {entry.masked.join(", ")}
                        </span>
                      </div>
                    )}
                    {(entry.at || typeof entry.ms === "number") && (
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-zinc-400">Checked</span>
                        <span className="text-zinc-300">
                          {[entry.at, typeof entry.ms === "number" ? `${entry.ms}ms` : null]
                            .filter(Boolean)
                            .join(" · ")}
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export default AnalystFocusCheckCard;
