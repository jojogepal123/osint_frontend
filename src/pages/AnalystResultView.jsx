import { useNavigate, useParams, Link } from "react-router-dom";
import AnalystResultContent from "../components/analyst/AnalystResultContent";

// Read-only "view saved result" page reached by a direct link to a saved
// Analyst Data record. The in-panel "View" button now opens this same
// content in a modal instead (components/analyst/AnalystResultModal.jsx);
// this route still works for a direct/shared URL.

const AnalystResultView = () => {
  const navigate = useNavigate();
  const params = useParams();
  const publicId = params.publicId;

  return (
    <div className="min-h-screen bg-zinc-950">
      <header className="bg-zinc-950/90 backdrop-blur-sm border-b border-white/5 px-4 sm:px-8 py-4 flex items-center justify-between gap-4 flex-wrap">
        <Link
          to="/analyst-data"
          className="text-sm font-medium text-amber-400 hover:text-amber-300"
        >
          ← Back to Analyst Data
        </Link>
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="text-sm font-medium text-zinc-400 hover:text-zinc-100"
        >
          Close
        </button>
      </header>

      <div className="max-w-6xl mx-auto px-4 sm:px-8 py-8 text-zinc-300">
        <AnalystResultContent publicId={publicId} onBack={() => navigate("/analyst-data")} />
      </div>
    </div>
  );
};

export default AnalystResultView;
