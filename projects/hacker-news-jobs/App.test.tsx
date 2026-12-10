import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import App from "./App";

const API_URL = "https://hacker-news.firebaseio.com/v0";

function jsonResponse(value: unknown) {
  return {
    ok: true,
    status: 200,
    json: async () => value,
  };
}

function makeJob(id: number, extra: Record<string, unknown> = {}) {
  return {
    id,
    by: `poster-${id}`,
    time: 1683838872 + id,
    title: `Job ${id}`,
    ...extra,
  };
}

function itemIdFromRequest(input: RequestInfo | URL) {
  const match = String(input).match(/\/item\/(\d+)\.json$/);
  return match ? Number(match[1]) : null;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("Hacker News Jobs Board", () => {
  it("shows Loading until the job IDs and initial details are fetched", async () => {
    let resolveIds!: (value: ReturnType<typeof jsonResponse>) => void;
    let resolveJob!: (value: ReturnType<typeof jsonResponse>) => void;
    const fetchMock = vi.fn((input: RequestInfo | URL) => {
      if (String(input).endsWith("/jobstories.json")) {
        return new Promise((resolve) => {
          resolveIds = resolve;
        });
      }
      return new Promise((resolve) => {
        resolveJob = resolve;
      });
    });
    vi.stubGlobal("fetch", fetchMock);

    render(<App />);

    expect(screen.getByRole("status")).toHaveTextContent("Loading...");
    await act(async () => {
      resolveIds(jsonResponse([1]));
    });
    expect(screen.getByRole("status")).toHaveTextContent("Loading...");
    await act(async () => {
      resolveJob(jsonResponse(makeJob(1)));
    });

    expect(await screen.findByText("Job 1")).toBeInTheDocument();
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
  });

  it("shows six jobs initially and links titles that have a URL", async () => {
    const records = Object.fromEntries(
      Array.from({ length: 6 }, (_, index) => {
        const id = index + 1;
        return [id, makeJob(id, id === 1 ? { url: "https://example.com/job/1" } : {})];
      }),
    );
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.endsWith("/jobstories.json")) {
        return jsonResponse([1, 2, 3, 4, 5, 6, 7]);
      }
      const id = itemIdFromRequest(input)!;
      return jsonResponse(records[id] ?? makeJob(id));
    });
    vi.stubGlobal("fetch", fetchMock);

    render(<App />);

    const jobs = await screen.findByRole("list", { name: "Job postings" });
    expect(screen.getByRole("heading", { name: "Hacker New Jobs Board" })).toBeInTheDocument();
    await screen.findByText("Job 6");
    expect(within(jobs).getAllByRole("listitem")).toHaveLength(6);
    const link = screen.getByRole("link", { name: "Job 1" });
    expect(link).toHaveAttribute("href", "https://example.com/job/1");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
    expect(screen.getByRole("button", { name: "Load more" })).toBeEnabled();
    expect(jobs.querySelector("time")).toHaveAttribute("dateTime");
  });

  it("continues past deleted and missing records to fill six jobs", async () => {
    const ids = Array.from({ length: 10 }, (_, index) => index + 1);
    const records: Record<number, unknown> = {
      1: makeJob(1),
      2: makeJob(2),
      3: makeJob(3),
      4: makeJob(4),
      5: { ...makeJob(5), deleted: true },
      6: { ...makeJob(6), dead: true },
      7: null,
      8: makeJob(8),
      9: makeJob(9),
      10: makeJob(10),
    };
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      if (String(input).endsWith("/jobstories.json")) return jsonResponse(ids);
      const id = itemIdFromRequest(input)!;
      return jsonResponse(records[id] ?? null);
    });
    vi.stubGlobal("fetch", fetchMock);

    render(<App />);

    const jobs = await screen.findByRole("list", { name: "Job postings" });
    await screen.findByText("Job 9");
    expect(within(jobs).getAllByRole("listitem")).toHaveLength(6);
    expect(screen.queryByText("Job 5")).not.toBeInTheDocument();
    expect(screen.queryByText("Job 6")).not.toBeInTheDocument();
    expect(fetchMock.mock.calls.filter(([input]) => itemIdFromRequest(input) !== null)).toHaveLength(9);
    expect(screen.getByRole("button", { name: "Load more" })).toBeInTheDocument();
  });

  it("loads a partial final page and hides Load more without an empty request", async () => {
    const ids = Array.from({ length: 8 }, (_, index) => index + 1);
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      if (String(input).endsWith("/jobstories.json")) return jsonResponse(ids);
      const id = itemIdFromRequest(input)!;
      return jsonResponse(makeJob(id));
    });
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();

    render(<App />);

    await screen.findByText("Job 6");
    await user.click(screen.getByRole("button", { name: "Load more" }));
    await screen.findByText("Job 8");

    expect(screen.getAllByRole("listitem")).toHaveLength(8);
    expect(screen.queryByRole("button", { name: "Load more" })).not.toBeInTheDocument();
    expect(fetchMock.mock.calls.filter(([input]) => itemIdFromRequest(input) !== null)).toHaveLength(8);
  });

  it("allows keyboard activation and disables Load more while details load", async () => {
    const ids = Array.from({ length: 12 }, (_, index) => index + 1);
    const delayedResolvers = new Map<number, (value: ReturnType<typeof jsonResponse>) => void>();
    const fetchMock = vi.fn((input: RequestInfo | URL) => {
      if (String(input).endsWith("/jobstories.json")) {
        return Promise.resolve(jsonResponse(ids));
      }
      const id = itemIdFromRequest(input)!;
      if (id > 6) {
        return new Promise((resolve) => delayedResolvers.set(id, resolve));
      }
      return Promise.resolve(
        jsonResponse(makeJob(id, id === 1 ? { url: "https://example.com/job/1" } : {})),
      );
    });
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();

    render(<App />);

    await screen.findByText("Job 6");
    await user.tab();
    expect(screen.getByRole("link", { name: "Job 1" })).toHaveFocus();
    await user.tab();
    const button = screen.getByRole("button", { name: "Load more" });
    expect(button).toHaveFocus();
    await user.keyboard("{Enter}");

    await waitFor(() => expect(button).toBeDisabled());
    expect(button).toHaveTextContent("Loading...");

    await act(async () => {
      for (let id = 7; id <= 12; id++) {
        delayedResolvers.get(id)?.(jsonResponse(makeJob(id)));
      }
    });

    expect(await screen.findByText("Job 12")).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(12);
  });

  it("does not fetch job details when the ID response is empty", async () => {
    const fetchMock = vi.fn(async () => jsonResponse([]));
    vi.stubGlobal("fetch", fetchMock);

    render(<App />);

    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("No job postings"));
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("button", { name: "Load more" })).not.toBeInTheDocument();
  });
});
