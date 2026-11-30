import { useEffect, useRef } from "react";
import AnalystResultContent from "./AnalystResultContent";

// Shows a saved Analyst Data result in a modal instead of navigating to a
// new URL. Dark chrome to match the Analyst panel; the content body itself
// keeps the existing light profile-card styling, same as the standalone
// route page (pages/AnalystResultView.jsx), which both share.
export default function AnalystResultModal({ publicId, onClose }) {
  const closeRef = useRef(null);

  useEffect(() => {
    if (!publicId) return;

    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };

    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [publicId, onClose]);

  if (!publicId) return null;

  return (
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center p-0 sm:p-6 bg-black/70 backdrop-blur-sm"
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
        className="w-full h-full sm:h-auto sm:max-h-[90vh] sm:max-w-5xl bg-zinc-950 sm:rounded-2xl border border-white/10 shadow-2xl overflow-hidden flex flex-col"
      >
        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-white/5 shrink-0">
          <span className="text-sm font-medium text-zinc-100 tracking-tight">
            Saved result
          </span>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="text-sm font-medium text-zinc-400 hover:text-zinc-100"
          >
            Close
          </button>
        </div>
        <div className="flex-1 overflow-y-auto custom-scrollbar2 bg-zinc-950 p-4 sm:p-6 text-zinc-300">
          <AnalystResultContent publicId={publicId} onBack={onClose} />
        </div>
      </div>
    </div>
  );
}
