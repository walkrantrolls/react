import { useCallback, useEffect, useRef, useState } from "react";

const PAGE_SIZE = 6;
const API_URL = "https://hacker-news.firebaseio.com/v0";

const timestampFormatter = new Intl.DateTimeFormat(undefined, {
  dateStyle: "medium",
  timeStyle: "short",
});

type Job = {
  id: number;
  by?: string;
  time: number;
  title: string;
  url?: string;
  deleted?: boolean;
  dead?: boolean;
};

type Status = "loading-ids" | "loading-jobs" | "idle" | "error";

const fetchJson = async (path: string, signal: AbortSignal) => {
  const response = await fetch(API_URL + path, { signal });
  if (!response.ok) {
    throw new Error(`Request failed (${response.status})`);
  }
  return response.json();
};

export default function App() {
  const jobIds = useRef<number[] | null>(null);
  const nextIdIndex = useRef(0);
  const pendingRequest = useRef<AbortController | null>(null);
  const [status, setStatus] = useState<Status>("loading-ids");
  const [jobs, setJobs] = useState<Job[]>([]);
  const [showLoadButton, setShowLoadButton] = useState(false);

  const loadJobs = useCallback(async () => {
    if (pendingRequest.current !== null) return;

    const request = new AbortController();
    pendingRequest.current = request;
    const { signal } = request;
    const pageJobs: Job[] = [];

    try {
      let ids = jobIds.current;
      if (ids === null) {
        setStatus("loading-ids");
        ids = await fetchJson("/jobstories.json", signal);
        if (signal.aborted) return;
        jobIds.current = ids;
      }

      setStatus("loading-jobs");

      while (
        pageJobs.length < PAGE_SIZE &&
        nextIdIndex.current < ids.length
      ) {
        const remainingSlots = PAGE_SIZE - pageJobs.length;
        const idsToFetch = ids.slice(
          nextIdIndex.current,
          nextIdIndex.current + remainingSlots,
        );
        const details = await Promise.all(
          idsToFetch.map((id) => fetchJson(`/item/${id}.json`, signal)),
        );
        if (signal.aborted) return;

        nextIdIndex.current += idsToFetch.length;
        pageJobs.push(
          ...details.filter(
            (job: Job | null) => job != null && !job.deleted && !job.dead,
          ),
        );
      }

      if (signal.aborted) return;
      if (pageJobs.length > 0) {
        setJobs((previousJobs) => previousJobs.concat(pageJobs));
      }
      setShowLoadButton(nextIdIndex.current < ids.length);
      setStatus("idle");
    } catch {
      if (signal.aborted) return;
      if (pageJobs.length > 0) {
        setJobs((previousJobs) => previousJobs.concat(pageJobs));
      }
      setShowLoadButton(true);
      setStatus("error");
    } finally {
      if (pendingRequest.current === request) {
        pendingRequest.current = null;
      }
    }
  }, []);

  useEffect(() => {
    loadJobs();
    return () => {
      pendingRequest.current?.abort();
      pendingRequest.current = null;
    };
  }, [loadJobs]);

  const isLoading = status === "loading-ids" || status === "loading-jobs";
  const statusMessage = isLoading
    ? "Loading..."
    : status === "error"
      ? "Unable to load jobs. Please try again."
      : jobs.length === 0
        ? "No job postings are available right now."
        : "";

  return (
    <div className="app">
      <p className="eyebrow">HACKER NEWS / YC COMPANIES</p>
      <h1 className="title">Hacker News Jobs Board</h1>
      <p className="intro">
        Recent roles posted by YC companies, gathered from the Hacker News API.
      </p>

      <p className="status-message" role="status" aria-live="polite">
        {statusMessage}
      </p>

      <div className="jobs" role="list" aria-label="Job postings">
        {jobs.map((job) => {
          const jobDate = new Date(job.time * 1000);
          return (
            <article className="post" role="listitem" key={job.id}>
              <h2 className="post__title">
                {job.url ? (
                  <a href={job.url} target="_blank" rel="noopener noreferrer">
                    {job.title}
                  </a>
                ) : (
                  job.title
                )}
              </h2>
              <p className="post__metadata">
                <span>Posted by {job.by ?? "Unknown"}</span>
                <span aria-hidden="true">·</span>
                <time dateTime={jobDate.toISOString()}>
                  {timestampFormatter.format(jobDate)}
                </time>
              </p>
            </article>
          );
        })}
      </div>

      {showLoadButton && (
        <button
          type="button"
          className="load-more-button"
          disabled={isLoading}
          onClick={loadJobs}
        >
          {isLoading ? "Loading..." : status === "error" ? "Retry" : "Load more"}
        </button>
      )}
    </div>
  );
}
