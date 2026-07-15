import { describe, expect, it } from "vitest";
import { competitionMockScenarios, getCompetitionMock } from "../mock-data";

describe("competition mock scenarios", () => {
  it("provides all four data scenarios", () => {
    expect(Object.keys(competitionMockScenarios)).toEqual([
      "upcoming",
      "live-empty",
      "live",
      "completed",
    ]);
  });

  it("keeps live standings ordered with exactly five prize positions", () => {
    const { leaderboard } = getCompetitionMock("live");

    expect(leaderboard.map((entry) => entry.rank)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    expect(leaderboard.filter((entry) => entry.isPrizePosition)).toHaveLength(5);
  });

  it("uses decimal strings for scores", () => {
    const { leaderboard } = getCompetitionMock("live");

    for (const entry of leaderboard) {
      expect(entry.scoreUsd).toMatch(/^\d+\.\d{2}$/);
    }
  });
});
