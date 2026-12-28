import { useState } from "react";
import instance from "../api/axios";
import { useNavigate, useLocation } from "react-router-dom";
import { toast } from "react-toastify";
import FullScreenLoader from "./FullScreenLoader";
import useAuthContext from "../context/AuthContext";
import { embedProfileImages } from "../utils/imageToBase64";
import SaveCategoryModal from "./SaveCategoryModal";

const AI_REPORT_ENDPOINT_BY_TYPE = {
  tel: "/api/generate-ai-report",
  email: "/api/generate-ai-report",
};

const ResultHeader = ({
  userInput,
  type,
  results,
  modalOpen,
  searchInput,
  searchQueryPublicId,
  disableSave = false,
}) => {
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [savingCategory, setSavingCategory] = useState(false);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);
  const { user } = useAuthContext();
  const location = useLocation();
  const handleBack = () => navigate(-1);

  const downloadPdfBlob = (blob, filename) => {
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  const handleCategorySelect = async (category) => {
    setSavingCategory(true);
    try {
      if (searchQueryPublicId) {
        await instance.put(`/api/search-results/${searchQueryPublicId}/category`, {
          category,
        });
      }
      toast.success(`Saved to Analyst Data as ${category}`);

      if (searchQueryPublicId && (type === "tel" || type === "email")) {
        try {
          const res = await instance.get(
            `/api/search-results/${searchQueryPublicId}/download`,
            { responseType: "blob" },
          );
          const blob = new Blob([res.data], { type: "application/pdf" });
          downloadPdfBlob(blob, `${type}-report-${userInput || "search"}.pdf`);
        } catch {
          toast.error("Saved, but failed to download the PDF report.");
        }
      }
    } catch {
      toast.error("Failed to save this search to Analyst Data.");
    } finally {
      setSavingCategory(false);
      setShowCategoryModal(false);
    }
  };

  const handleCategoryCancel = () => setShowCategoryModal(false);

  const handleGenerateReport = async () => {
    if (!AI_REPORT_ENDPOINT_BY_TYPE[type]) {
      toast.error("AI Report is only available for phone and email searches.");
      return;
    }
    setIsAiLoading(true);
    try {
      const resultsWithImages = await embedProfileImages(results);
      const res = await instance.post(
        AI_REPORT_ENDPOINT_BY_TYPE[type],
        {
          userInput,
          type,
          results: resultsWithImages,
        },
        {
          responseType: "blob",
        }
      );
      const blob = new Blob([res.data], { type: "application/pdf" });
      downloadPdfBlob(
        blob,
        `ai-generated-report-${userInput || "search"}.pdf`,
      );
    } catch {
      toast.error("Error generating AI report. Please try again.");
    } finally {
      setIsAiLoading(false);
    }
  };

  // Hide the entire bar when any modal (image / social profile) is open.
  if (modalOpen) return null;

  return (
    <>
      {isAiLoading && <FullScreenLoader text="Generating AI Report..." />}
      <SaveCategoryModal
        open={showCategoryModal}
        onSelect={handleCategorySelect}
        onCancel={handleCategoryCancel}
        saving={savingCategory}
      />
      <div
        className={`max-w-6xl w-full mx-auto mt-10 sm:mt-12 ${
          modalOpen ? "z-10" : "z-40"
        } transition-all duration-300 ease-in-out hide-on-pdf`}
      >
        <div className="rounded-xl mx-auto text-white p-3 md:p-4 bg-teal-700 bg-opacity-30 backdrop-blur-sm shadow-lg">
          <div className="flex flex-col lg:flex-row md:items-center md:justify-between gap-3 md:gap-4">
            <div className="w-full md:w-auto">
              <div className="flex justify-center items-center gap-3">
                <span className="text-white text-lg sm:text-xl font-medium truncate">
                  {userInput || searchInput}
                </span>
                <button
                  className="text-custom-lime relative"
                  onClick={() => {
                    if (userInput || searchInput) {
                      navigator.clipboard.writeText(userInput || searchInput);
                      setCopied(true);
                      setTimeout(() => {
                        setCopied(false);
                      }, 3000);
                    }
                  }}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="lucide lucide-clipboard w-6 h-6 text-custom-lime"
                  >
                    <rect width="8" height="4" x="8" y="2" rx="1" ry="1"></rect>
                    <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"></path>
                  </svg>
                </button>
                {copied && (
                  <span
                    className={`text-xs text-black bg-custom-lime px-4 py-1.5 rounded-md transition-opacity duration-500 flex items-center ${
                      copied ? "opacity-100" : "opacity-0"
                    }`}
                  >
                    <svg
                      className="w-3 h-3 text-black me-1.5"
                      aria-hidden="true"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 16 12"
                    >
                      <path
                        stroke="currentColor"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M1 5.917 5.724 10.5 15 1.5"
                      />
                    </svg>
                    Copied!
                  </span>
                )}
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-2 md:gap-4 w-full md:w-auto">
              <div className="text-sm text-gray-100 rounded-lg bg-gradient-to-r from-[#00b09b] to-[#96c93d]">
                <button
                  className="flex items-center gap-2 w-full px-4 py-2 text-xs md:text-sm"
                  onClick={handleGenerateReport}
                  role="menuitem"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                    className="size-5"
                  >
                    <path d="M15.98 1.804a1 1 0 0 0-1.96 0l-.24 1.192a1 1 0 0 1-.784.785l-1.192.238a1 1 0 0 0 0 1.962l1.192.238a1 1 0 0 1 .785.785l.238 1.192a1 1 0 0 0 1.962 0l.238-1.192a1 1 0 0 1 .785-.785l1.192-.238a1 1 0 0 0 0-1.962l-1.192-.238a1 1 0 0 1-.785-.785l-.238-1.192ZM6.949 5.684a1 1 0 0 0-1.898 0l-.683 2.051a1 1 0 0 1-.633.633l-2.051.683a1 1 0 0 0 0 1.898l2.051.684a1 1 0 0 1 .633.632l.683 2.051a1 1 0 0 0 1.898 0l.683-2.051a1 1 0 0 1 .633-.633l2.051-.683a1 1 0 0 0 0-1.898l-2.051-.683a1 1 0 0 1-.633-.633L6.95 5.684ZM13.949 13.684a1 1 0 0 0-1.898 0l-.184.551a1 1 0 0 1-.632.633l-.551.183a1 1 0 0 0 0 1.898l.551.183a1 1 0 0 1 .633.633l.183.551a1 1 0 0 0 1.898 0l.184-.551a1 1 0 0 1 .632-.633l.551-.183a1 1 0 0 0 0-1.898l-.551-.184a1 1 0 0 1-.633-.632l-.183-.551Z" />
                  </svg>
                  AI Report
                </button>
              </div>
              <div
                className="relative w-full sm:w-auto"
                data-headlessui-state=""
              >
                {location.pathname !== "/corporate-results" &&
                  location.pathname !== "/verification-results" && (
                    <button
                      className="flex items-center justify-center gap-2 rounded-md px-4 py-2 text-sm bg-white/10 backdrop-blur-lg w-full sm:w-auto disabled:opacity-40 disabled:cursor-not-allowed"
                      id="headlessui-menu-button-:r2:"
                      type="button"
                      aria-haspopup="menu"
                      aria-expanded="false"
                      data-headlessui-state=""
                      onClick={() => setShowCategoryModal(true)}
                      disabled={disableSave}
                      title={
                        disableSave
                          ? "Waiting for all data (Digital Footprint scan) to finish before saving"
                          : "Save this result"
                      }
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="lucide lucide-file-down w-4 h-4 text-white"
                      >
                        <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"></path>
                        <path d="M14 2v4a2 2 0 0 0 2 2h4"></path>
                        <path d="M12 18v-6"></path>
                        <path d="m9 15 3 3 3-3"></path>
                      </svg>
                      <span>Save Results</span>
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="lucide lucide-chevron-down w-3 h-3 text-white"
                      >
                        <path d="m6 9 6 6 6-6"></path>
                      </svg>
                    </button>
                  )}
              </div>
              {user && (
                <div className="text-sm text-[#060714] rounded-lg  px-4 py-2  bg-custom-lime">
                  Credits:{" "}
                  <span className="font-semibold">
                    {Number(user.credits).toFixed(2)}
                  </span>
                </div>
              )}

              <button
                className="text-[#060714] flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium bg-custom-lime transition-colors w-full sm:w-auto"
                onClick={handleBack}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="lucide lucide-search w-4 h-4 text-[#060714]"
                >
                  <circle cx="11" cy="11" r="8"></circle>
                  <path d="m21 21-4.3-4.3"></path>
                </svg>
                New Search
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ResultHeader;
