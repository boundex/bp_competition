import { act, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CompetitionDashboardError } from "../competition-dashboard-error";
import { CompetitionDashboardSkeleton } from "../competition-dashboard-skeleton";
import { CompetitionLeaderboard } from "../competition-leaderboard";
import { getCompetitionMock } from "../mock-data";
import { CompetitionRules } from "../competition-rules";
import { CompetitionStatusBanner } from "../competition-status-banner";

afterEach(() => {
  vi.useRealTimers();
});

describe("CompetitionStatusBanner", () => {
  it("starts its countdown after hydration", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-07-13T00:00:00.000Z"));
    const { competition } = getCompetitionMock("upcoming");

    render(<CompetitionStatusBanner competition={competition} />);
    const countdown = screen.getByLabelText("Competition starts in");
    expect(within(countdown).getAllByText("--")).toHaveLength(4);

    act(() => {
      vi.advanceTimersByTime(1_000);
    });

    expect(within(countdown).queryByText("--")).not.toBeInTheDocument();
  });

  it("shows the correct live state", () => {
    render(<CompetitionStatusBanner competition={getCompetitionMock("live").competition} />);

    expect(screen.getByText("Competition live")).toBeInTheDocument();
    expect(screen.getByText("Competition ends in")).toBeInTheDocument();
  });
});

describe("CompetitionLeaderboard", () => {
  it("renders eight ranked traders and five prize badges", () => {
    render(<CompetitionLeaderboard data={getCompetitionMock("live")} />);

    expect(screen.getAllByRole("row")).toHaveLength(9);
    expect(screen.getAllByText("Prize position")).toHaveLength(5);
    expect(screen.getByText("$8,421.37")).toBeInTheDocument();
  });

  it("renders the upcoming empty state", () => {
    render(<CompetitionLeaderboard data={getCompetitionMock("upcoming")} />);

    expect(screen.getByText("Standings open soon")).toBeInTheDocument();
    expect(
      screen.getByText("The leaderboard will open when the competition begins."),
    ).toBeInTheDocument();
  });

  it("labels completed results as final standings", () => {
    render(<CompetitionLeaderboard data={getCompetitionMock("completed")} />);

    expect(screen.getByText("Final standings")).toBeInTheDocument();
  });
});

describe("CompetitionRules", () => {
  it("renders four rules, the score formula, and five equal prizes", () => {
    const { competition } = getCompetitionMock("live");
    render(<CompetitionRules competition={competition} />);

    expect(screen.getAllByRole("listitem")).toHaveLength(4);
    expect(screen.getByText("max(payout − stake, $0)")).toBeInTheDocument();
    expect(screen.getAllByRole("article")).toHaveLength(5);
    expect(screen.getAllByText("1-of-1 ordinal")).toHaveLength(5);
  });
});

describe("dashboard feedback states", () => {
  it("exposes an accessible loading state", () => {
    render(<CompetitionDashboardSkeleton />);

    expect(screen.getByLabelText("Loading competition")).toHaveAttribute("aria-busy", "true");
  });

  it("explains an error and provides a retry link", () => {
    render(<CompetitionDashboardError />);

    expect(screen.getByRole("alert")).toHaveTextContent("We couldn't load the competition.");
    expect(screen.getByRole("link", { name: "Try again" })).toHaveAttribute("href", "/");
  });
});
