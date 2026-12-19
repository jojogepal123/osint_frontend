/* eslint-disable react/prop-types */
import { useMemo, useState } from "react";
import {
  FaSearch,
  FaExternalLinkAlt,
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

// Brand icon + color per platform. Platforms with no safe/available brand
// icon (adult sites, JioMart, the generic Web/Caller-ID entries) fall back
// to a neutral glyph below.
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

// The engine only returns a dynamic `url` (the actual recovery page reached)
// for a handful of bespoke checkers (Facebook, Instagram, Microsoft, Zoho,
// Google, Yahoo). Every other platform still gets a link — its official
// login/account-recovery page — so every found platform is clickable.
const FALLBACK_LINKS = {
  "Apple ID": () => "https://iforgot.apple.com/",
  "Outlook / Hotmail / Live": () => "https://account.live.com/password/reset",
  Netflix: () => "https://www.netflix.com/loginhelp",
  Goodreads: () => "https://www.goodreads.com/user/forgot_password",
  "Pi Network": () => "https://minepi.com/login",
  Spotify: () => "https://accounts.spotify.com/en/password-reset",
  JioMart: () => "https://www.jiomart.com/",
  PayPal: () => "https://www.paypal.com/myaccount/iforgot",
  Amazon: () => "https://www.amazon.com/ap/signin",
  X: () => "https://x.com/account/begin_password_reset",
  LinkedIn: () => "https://www.linkedin.com/uas/request-password-reset",
  Pornhub: () => "https://www.pornhub.com/",
  xHamster: () => "https://xhamster.com/",
  Stripchat: () => "https://stripchat.com/",
  ManyVids: () => "https://www.manyvids.com/",
  "Caller ID": () => "https://www.truecaller.com/",
  "Web / Google": (value) =>
    `https://www.google.com/search?q=${encodeURIComponent(value || "")}`,
};

const platformLink = (platform, url, value) =>
  url || FALLBACK_LINKS[platform]?.(value) || null;

/**
 * Renders the focus-api ("focus-check") results. `data` is the live job
 * snapshot from the `useFocusJob` hook (which polls `GET /api/focus-job/{job}`
 * until done). While the job is still running this shows just a loader with
 * live progress; once `status === "done"` it shows only the platforms that
 * were found, each collapsed to just its brand icon and name; clicking a
 * card expands it to show everything the engine returned (masked hints,
 * detail text, signal confidence, timing) plus a link to the recovery page.
 * This component only renders — it does not poll itself.
 */
export const FocusCheckCard = ({ data }) => {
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

  const job = data;
  const isDone = job.status === "done";

  return (
    <div className="w-full mt-4 p-4 rounded-lg bg-green border border-gray-700/60 shadow-2xl backdrop-blur-md">
      <div className="flex items-center justify-between flex-wrap gap-3 mb-4">
        <div className="flex items-center gap-3">
          <FaSearch className="text-lime-200 w-5 h-5" />
          <h2 className="text-white text-xl font-bold tracking-wide">
            Digital Footprint — Account Discovery
          </h2>
        </div>
        <div className="flex items-center gap-3">
          {typeof job.total === "number" && (
            <span className="text-xs text-gray-400">
              {isDone
                ? `${job.done ?? entries.length}/${job.total} platforms checked${job.elapsed ? ` · ${job.elapsed}s` : ""}`
                : `Checking… ${job.done ?? 0}/${job.total} platforms`}
            </span>
          )}
          {isDone && entries.length > 0 && (
            <button
              type="button"
              onClick={toggleAll}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-lime-500/10 border border-lime-500/40 text-lime-200 hover:bg-lime-500/20 transition-colors"
            >
              {allExpanded ? "Collapse all" : "Expand all"}
              <FaChevronDown
                className={`w-3 h-3 transition-transform ${allExpanded ? "rotate-180" : ""}`}
              />
            </button>
          )}
        </div>
      </div>

      {!isDone && (
        <div className="flex flex-col items-center justify-center gap-3 py-10">
          <span className="relative flex h-10 w-10">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-lime-400/40"></span>
            <span className="relative inline-flex items-center justify-center rounded-full h-10 w-10 bg-lime-500/20 border border-lime-500/50">
              <FaSearch className="text-lime-300 w-4 h-4" />
            </span>
          </span>
          <p className="text-gray-300 text-sm">
            Checking {job.total ?? "…"} platforms for a match
            {job.value ? ` — ${job.value}` : ""}…
          </p>
          <div className="w-full max-w-xs h-1.5 rounded-full bg-gray-800 overflow-hidden">
            <div
              className="h-full bg-lime-400 transition-all duration-500"
              style={{
                width: job.total
                  ? `${Math.min(100, ((job.done ?? 0) / job.total) * 100)}%`
                  : "5%",
              }}
            />
          </div>
        </div>
      )}

      {isDone && entries.length === 0 && (
        <p className="text-gray-400 text-sm py-6 text-center">
          No accounts found on any checked platform.
        </p>
      )}

      {isDone && entries.length > 0 && (
        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 items-start">
          {entries.map((entry) => {
            const { icon: Icon, color } = platformIcon(entry.platform);
            const href = platformLink(entry.platform, entry.url, job.value);
            const isOpen = expanded.has(entry.platform);

            return (
              <li
                key={entry.platform}
                className="rounded-lg border bg-lime-500/10 border-lime-500/40 overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => toggle(entry.platform)}
                  aria-expanded={isOpen}
                  className="w-full flex items-center gap-3 p-3 text-left hover:bg-lime-500/10 transition-colors"
                >
                  <span
                    className="flex items-center justify-center w-9 h-9 rounded-full shrink-0 bg-gray-950/60"
                    style={{ color }}
                  >
                    <Icon className="w-4 h-4" />
                  </span>
                  <span className="font-semibold text-gray-100 truncate flex-1">
                    {entry.platform}
                  </span>
                  <FaChevronDown
                    className={`w-3 h-3 text-gray-400 shrink-0 transition-transform ${isOpen ? "rotate-180" : ""}`}
                  />
                </button>

                {isOpen && (
                  <div className="px-3 pb-3 flex flex-col gap-2 border-t border-lime-500/20 pt-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-gray-400">Status</span>
                      <span className="text-lime-300 font-medium">Registered</span>
                    </div>
                    {typeof entry.certain === "boolean" && (
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-gray-400">Signal</span>
                        <span className="text-gray-300">
                          {entry.certain ? "Certain" : "Weak (generic recovery flow)"}
                        </span>
                      </div>
                    )}
                    {Array.isArray(entry.masked) && entry.masked.length > 0 && (
                      <div className="flex flex-col gap-0.5">
                        <span className="text-xs text-gray-400">Masked hint</span>
                        <span className="text-xs text-gray-200 break-words">
                          {entry.masked.join(", ")}
                        </span>
                      </div>
                    )}
                    {entry.detail && (
                      <div className="flex flex-col gap-0.5">
                        <span className="text-xs text-gray-400">Detail</span>
                        <span className="text-xs text-gray-200 break-words">
                          {entry.detail}
                        </span>
                      </div>
                    )}
                    {(entry.at || typeof entry.ms === "number") && (
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-gray-400">Checked</span>
                        <span className="text-gray-300">
                          {[entry.at, typeof entry.ms === "number" ? `${entry.ms}ms` : null]
                            .filter(Boolean)
                            .join(" · ")}
                        </span>
                      </div>
                    )}
                    {href && (
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="flex items-center justify-center gap-2 mt-1 px-3 py-1.5 rounded-md text-xs font-semibold bg-lime-500/20 border border-lime-500/50 text-lime-200 hover:bg-lime-500/30 transition-colors"
                      >
                        Open recovery page
                        <FaExternalLinkAlt className="w-3 h-3" />
                      </a>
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

export default FocusCheckCard;
