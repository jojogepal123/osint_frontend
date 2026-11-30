import { useEffect, useRef } from "react";

const CATEGORIES = ["Analyst", "Business", "Individual", "Others"];

/**
 * Asks the user to pick a category before the "Save Results" dropdown opens.
 */
export default function SaveCategoryModal({ open, onSelect, onCancel, saving = false }) {
  const cancelRef = useRef(null);

  useEffect(() => {
    if (!open) return;

    const onKey = (e) => {
      if (e.key === "Escape" && !saving) onCancel();
    };

    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    cancelRef.current?.focus();

    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onCancel, saving]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in"
      onClick={() => !saving && onCancel()}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="save-category-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-gray-900 border border-white/10 rounded-2xl shadow-2xl shadow-black/60 overflow-hidden animate-scale-in"
      >
        <div className="p-5 border-b border-white/5">
          <h2 id="save-category-title" className="text-white font-semibold text-base">
            Select a category
          </h2>
          <p className="text-gray-500 text-xs mt-0.5">
            Choose who this saved result is for.
          </p>
        </div>

        <div className="p-5 grid grid-cols-2 gap-3">
          {CATEGORIES.map((category) => (
            <button
              key={category}
              onClick={() => onSelect(category)}
              disabled={saving}
              className="py-3 px-4 rounded-lg border border-white/10 bg-black/30 text-white text-sm font-medium hover:bg-lime-400/10 hover:border-lime-400/40 hover:text-lime-300 transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {saving && (
                <span className="w-3.5 h-3.5 border-2 border-white/40 border-t-transparent rounded-full animate-spin" />
              )}
              {category}
            </button>
          ))}
        </div>

        <div className="flex gap-3 px-5 pb-5">
          <button
            ref={cancelRef}
            onClick={onCancel}
            disabled={saving}
            className="flex-1 py-2 rounded-lg border border-white/10 text-gray-400 hover:text-white hover:bg-white/5 text-sm transition-colors disabled:opacity-40"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
