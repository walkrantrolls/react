import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import JobPost from "./JobPost";
import type { Job } from "./types";

const sampleJob: Job = {
  id: 42,
  by: "poster",
  time: 1683838872,
  title: "Frontend Engineer",
};

describe("JobPost", () => {
  it("renders the title, poster, and timestamp", () => {
    const { container } = render(<JobPost job={sampleJob} />);

    expect(screen.getByRole("heading", { name: "Frontend Engineer" })).toBeInTheDocument();
    expect(screen.getByText("Posted by poster")).toBeInTheDocument();
    expect(container.querySelector("time")).toHaveAttribute(
      "dateTime",
      new Date(sampleJob.time * 1000).toISOString(),
    );
  });

  it("links the title when the posting includes a URL", () => {
    render(
      <JobPost
        job={{ ...sampleJob, url: "https://example.com/jobs/42" }}
      />,
    );

    const link = screen.getByRole("link", { name: "Frontend Engineer" });
    expect(link).toHaveAttribute("href", "https://example.com/jobs/42");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
  });
});
