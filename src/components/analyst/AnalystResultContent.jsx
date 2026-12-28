import instance from "../../api/axios";
import { ProfileFromTelApis } from "../../utils/ProfileFromTelApis";
import { ProfileFromEmailApis } from "../../utils/ProfileFromEmailApis";
import AnalystTelProfileCard from "./AnalystTelProfileCard";
import AnalystEmailProfileCard from "./AnalystEmailProfileCard";
import { AnalystOsintCard } from "./AnalystOsintCard";
import { AnalystGoogleCard } from "./AnalystGoogleCard";
import { AnalystGravatarCard } from "./AnalystGravatarCard";
import { AnalystFocusCheckCard } from "./AnalystFocusCheckCard";
import no_results_image from "../../assets/noresults.png";
import { useState, useEffect, Suspense, lazy, useMemo } from "react";
import InlineLoader from "../InlineLoader";

const Map = lazy(() => import("../Map"));

// Shared data-fetch + render logic for a saved Analyst-panel result, used by
// both the standalone route page (pages/AnalystResultView.jsx) and the
// in-page modal (AnalystResultModal.jsx), so the two never drift apart.

const checkTelEmpty = (TelProfile, osResults, focusFound) => {
  if (!TelProfile) return !focusFound;
  return (
    Object.values(TelProfile).every(
      (val) =>
        val === null ||
        (Array.isArray(val) && val.length === 0) ||
        (typeof val === "object" && Object.keys(val).length === 0),
    ) &&
    (!osResults || osResults.length === 0) &&
    !focusFound
  );
};

const checkEmailEmpty = (results, emailData, hibpResults, osResults, focusFound) => {
  const zehefFound = Array.isArray(results.zehefData?.data)
    ? results.zehefData.data.some((item) => item.status === "found")
    : false;
  const holeheUsed = Array.isArray(results.holeheData?.used)
    ? results.holeheData.used.length > 0
    : false;
  const emailEmpty =
    !emailData || emailData.success === null || emailData.error !== undefined;
  const hibpEmpty = !hibpResults || hibpResults.length === 0;
  const osintEmpty = !osResults || osResults.length === 0;
  return (
    emailEmpty && hibpEmpty && osintEmpty && !zehefFound && !holeheUsed && !focusFound
  );
};

export default function AnalystResultContent({ publicId, onBack }) {
  const [fetched, setFetched] = useState(null);
  const [loadingFetch, setLoadingFetch] = useState(true);
  const [fetchError, setFetchError] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoadingFetch(true);
    setFetchError(null);
    instance
      .get(`/api/search-results/${publicId}`)
      .then((res) => {
        if (!cancelled) setFetched(res.data);
      })
      .catch((err) => {
        if (!cancelled) {
          setFetchError(err.response?.data?.error || "Failed to load saved result.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingFetch(false);
      });
    return () => {
      cancelled = true;
    };
  }, [publicId]);

  const results = fetched?.results ?? null;
  const type = useMemo(() => {
    const raw = fetched?.search_type ?? fetched?.search_query?.type ?? null;
    if (raw === "phone" || raw === "tel") return "tel";
    if (raw === "email") return "email";
    return raw;
  }, [fetched]);
  const userInput = fetched?.search_query?.query ?? null;
  const category = fetched?.search_query?.category ?? null;

  const actualResults = useMemo(() => {
    const base = results?.data ?? results ?? {};
    return {
      ...base,
      emailData: base.emailData
        ? { ...base.emailData, maps_result: { reviews: base.mapData } }
        : base.emailData,
      zehefData: Array.isArray(base.gravatar)
        ? {
            data: base.gravatar.map((g) => ({
              source: "Gravatar",
              status: "found",
              ...g,
            })),
          }
        : base.zehefData,
      hibpData: base.breachData ?? base.hibpData,
      osintData: Array.isArray(base.osintData)
        ? { data: base.osintData }
        : base.osintData,
    };
  }, [results]);

  const TelProfile = useMemo(
    () => (results?.profile ? results.profile : ProfileFromTelApis(actualResults)),
    [results, actualResults],
  );
  const EmailProfile = useMemo(
    () => (results?.profile ? results.profile : ProfileFromEmailApis(actualResults)),
    [results, actualResults],
  );

  const emailData = actualResults?.emailData || null;
  const mapData = emailData?.maps_result?.reviews || null;
  const hibpResults = useMemo(() => actualResults?.hibpData || [], [actualResults]);
  const zehefResults = useMemo(() => actualResults?.zehefData?.data || [], [actualResults]);
  const osResults = actualResults?.osintData?.data || null;
  const focusResults = actualResults?.focusData || null;
  const focusFound = Array.isArray(focusResults?.found) && focusResults.found.length > 0;

  const isResultEmpty = () => {
    if (!results) return true;
    if (type === "tel") return checkTelEmpty(TelProfile, osResults, focusFound);
    if (type === "email")
      return checkEmailEmpty(results, emailData, hibpResults, osResults, focusFound);
    return true;
  };

  if (loadingFetch) {
    return (
      <div className="min-h-[300px] flex items-center justify-center">
        <InlineLoader />
      </div>
    );
  }

  if (fetchError) {
    return (
      <div className="min-h-[300px] flex flex-col items-center justify-center text-center px-4">
        <p className="text-red-400 mb-4">{fetchError}</p>
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="px-4 py-2 bg-amber-500 font-medium text-zinc-950 rounded-md hover:bg-amber-400"
          >
            Back to Analyst Data
          </button>
        )}
      </div>
    );
  }

  if (isResultEmpty()) {
    return (
      <div className="min-h-[300px] flex flex-col items-center justify-center">
        <img src={no_results_image} className="w-72 sm:w-1/3" alt="no-results" />
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="px-4 py-2 bg-amber-500 font-medium text-zinc-950 rounded-md hover:bg-amber-400"
          >
            Back to Analyst Data
          </button>
        )}
      </div>
    );
  }

  return (
    <div>
      <div className="mb-4">
        <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-100">{userInput}</h1>
        {category && (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 mt-1">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
            {category}
          </span>
        )}
      </div>

      {type === "tel" ? (
        <>
          <AnalystTelProfileCard
            profile={TelProfile}
            userInput={userInput}
            modalOpen={modalOpen}
            setModalOpen={setModalOpen}
            selectedImage={selectedImage}
            setSelectedImage={setSelectedImage}
          />
          {osResults !== null && <AnalystOsintCard data={osResults} />}
          {focusResults && <AnalystFocusCheckCard data={focusResults} />}
        </>
      ) : (
        <>
          <AnalystEmailProfileCard
            profile={EmailProfile}
            userInput={userInput}
            modalOpen={modalOpen}
            setModalOpen={setModalOpen}
            selectedImage={selectedImage}
            setSelectedImage={setSelectedImage}
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 items-stretch">
            {(emailData?.PROFILE_CONTAINER?.profile?.personId ?? emailData?.personId) && (
              <div className="h-full">
                <AnalystGoogleCard emailData={emailData} />
              </div>
            )}
            {zehefResults?.some(
              (item) => item.source === "Gravatar" && item.status === "found",
            ) && (
              <div className="h-full">
                <AnalystGravatarCard
                  data={zehefResults.filter(
                    (item) => item.source === "Gravatar" && item.status === "found",
                  )}
                />
              </div>
            )}
          </div>
          {Array.isArray(hibpResults) && hibpResults.length > 0 && (
            <div className="mt-4 bg-zinc-900/60 border border-white/5 rounded-xl shadow-sm p-6">
              <h2 className="text-zinc-100 text-lg font-semibold mb-4">
                Found breaches
              </h2>
              <ul className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {hibpResults.map((result, index) => (
                  <li
                    key={index}
                    className="flex items-center gap-3 p-3 rounded-lg bg-white/[0.03] border border-white/5"
                  >
                    <img
                      src={result.LogoPath || "https://via.placeholder.com/50"}
                      alt={result.Name}
                      className="w-8 h-8 rounded-full border border-white/10 bg-white object-contain"
                    />
                    <span className="font-medium text-zinc-200">{result.Name}</span>
                    {result.BreachDate && (
                      <span className="ml-auto px-2 py-0.5 rounded-full bg-amber-400/10 text-xs text-amber-400 font-medium font-mono tabular-nums">
                        {new Date(result.BreachDate).getFullYear()}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {osResults !== null && <AnalystOsintCard data={osResults} />}
          {Array.isArray(mapData) && mapData.length !== 0 && (
            <div className="mt-4 bg-zinc-900/60 border border-white/5 rounded-xl shadow-sm p-4">
              <Suspense fallback={<InlineLoader />}>
                <h2 className="text-lg font-semibold mb-4 text-zinc-100">Locations</h2>
                <Map data={mapData} />
              </Suspense>
            </div>
          )}
          {focusResults && <AnalystFocusCheckCard data={focusResults} />}
        </>
      )}
    </div>
  );
}
