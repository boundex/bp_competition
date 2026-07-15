import { describe, expect, it } from "vitest";
import { buildCompetitionDashboardData } from "../data/build-dashboard-data";
import type { CompetitionRuntimeConfig } from "../data/competition-config";
import type { CompetitionScoringPosition } from "../types";

const config: CompetitionRuntimeConfig = {
  id: "competition-test",
  title: "Binary Perps Trading Competition",
  startsAt: "2026-08-03T00:00:00.000Z",
  endsAt: "2026-08-10T00:00:00.000Z",
  prizeCount: 5,
  prizeName: "1-of-1 Bound Bunny ordinal",
  scoringDescription: "Winning realized profit.",
};

function position(
  id: string,
  participantId: string,
  state: CompetitionScoringPosition["state"],
  pnl: string | null,
): CompetitionScoringPosition {
  return {
    id,
    participant: { id: participantId, displayLabel: `wallet-${participantId}` },
    state,
    resolvedAt: "2026-08-05T12:00:00.000Z",
    realizedPnlUsd: pnl,
  };
}

describe("competition dashboard data builder", () => {
  it("builds live standings and counts unique account participants", () => {
    const dashboard = buildCompetitionDashboardData(
      config,
      [
        position("win-1", "account-a", "won", "12.5"),
        position("win-2", "account-a", "won", "7.5"),
        position("loss-1", "account-b", "lost", null),
      ],
      new Date("2026-08-06T00:00:00.000Z"),
    );

    expect(dashboard.competition.phase).toBe("live");
    expect(dashboard.competition.updatedAt).toBe("2026-08-06T00:00:00.000Z");
    expect(dashboard.totalParticipants).toBe(2);
    expect(dashboard.leaderboard).toHaveLength(2);
    expect(dashboard.leaderboard[0]).toMatchObject({
      participant: { id: "account-a" },
      scoreUsd: "20",
      winningPositions: 2,
    });
    expect(dashboard.leaderboard[1]).toMatchObject({
      participant: { id: "account-b" },
      scoreUsd: "0",
      winningPositions: 0,
    });
  });

  it("derives upcoming and completed phases from the clock", () => {
    expect(
      buildCompetitionDashboardData(config, [], new Date("2026-08-02T23:59:59.999Z"))
        .competition.phase,
    ).toBe("upcoming");
    expect(
      buildCompetitionDashboardData(config, [], new Date("2026-08-10T00:00:00.000Z"))
        .competition.phase,
    ).toBe("completed");
  });
});
