import type { Job } from "./types";

const timestampFormatter = new Intl.DateTimeFormat(undefined, {
  dateStyle: "medium",
  timeStyle: "short",
});

export default function JobPost({ job }: { job: Job }) {
  const jobDate = new Date(job.time * 1000);

  return (
    <article className="post" role="listitem">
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
}
