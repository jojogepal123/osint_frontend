import { useEffect, useRef, useState } from "react";
import axios from "../api/axios";

const POLL_INTERVAL_MS = 3000;

/**
 * Focus-check results start as just `{ job, value, total }` (the backend only
 * starts the job and returns immediately, since a full check can take ~100s).
 * This hook polls `GET /api/focus-job/{job}` until the job is done, so callers
 * (the results page's "no results" check, the FocusCheckCard) can react to
 * live progress instead of treating an in-progress job as empty.
 */
export function useFocusJob(initialData) {
  const [focusJob, setFocusJob] = useState(initialData);
  const pollRef = useRef(null);

  useEffect(() => {
    setFocusJob(initialData);

    // No job to poll (nothing started, or already-complete saved result).
    if (!initialData?.job || initialData?.results) {
      return undefined;
    }

    let cancelled = false;
    const jobId = initialData.job;

    const poll = async () => {
      try {
        const res = await axios.get(`/api/focus-job/${jobId}`);
        if (cancelled) return;
        setFocusJob(res.data);
        if (res.data?.status === "done") {
          clearInterval(pollRef.current);
        }
      } catch {
        // Transient poll failure — keep retrying on the next tick.
      }
    };

    poll();
    pollRef.current = setInterval(poll, POLL_INTERVAL_MS);

    return () => {
      cancelled = true;
      clearInterval(pollRef.current);
    };
  }, [initialData]);

  const isPending = Boolean(focusJob?.job) && focusJob?.status !== "done";
  const focusFound = Array.isArray(focusJob?.found)
    ? focusJob.found.length > 0
    : false;

  return { focusJob, isPending, focusFound };
}

export default useFocusJob;
