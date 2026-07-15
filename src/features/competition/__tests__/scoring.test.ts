import { describe, expect, it } from "vitest";
import { scoreCompetition } from "../scoring";
import type { CompetitionScoringPosition } from "../types";

const window = {
  startsAt: "2026-08-03T00:00:00.000Z",
  endsAt: "2026-08-10T00:00:00.000Z",
  prizeCount: 2,
};

function position(
  overrides: Partial<CompetitionScoringPosition> = {},
): CompetitionScoringPosition {
  return {
    id: "position-1",
    participant: { id: "trader-a", displayLabel: "0xAAAA...AAAA" },
    state: "won",
    resolvedAt: "2026-08-05T12:00:00.000Z",
    realizedPnlUsd: "10.25",
    ...overrides,
  };
}

describe("scoreCompetition", () => {
  it("sums positive realized PnL from winning positions", () => {
    const leaderboard = scoreCompetition(
      [position(), position({ id: "position-2", realizedPnlUsd: "20.255" })],
      window,
    );

    expect(leaderboard[0]).toMatchObject({
      scoreUsd: "30.505",
      winningPositions: 2,
      lastScoringWinAt: "2026-08-05T12:00:00.000Z",
    });
  });

  it("includes the start boundary and excludes the end boundary", () => {
    const leaderboard = scoreCompetition(
      [
        position({ id: "start", resolvedAt: window.startsAt }),
        position({ id: "end", resolvedAt: window.endsAt }),
      ],
      window,
    );

    expect(leaderboard[0]).toMatchObject({ scoreUsd: "10.25", winningPositions: 1 });
  });

  it("gives zero to losses, cash-outs, invalid values, and out-of-window wins", () => {
    const states: CompetitionScoringPosition[] = [
      position({ id: "lost", state: "lost", realizedPnlUsd: "80" }),
      position({ id: "cashed", state: "cashed_out", realizedPnlUsd: "40" }),
      position({ id: "negative", realizedPnlUsd: "-5" }),
      position({ id: "missing", realizedPnlUsd: null }),
      position({ id: "invalid", realizedPnlUsd: "not-a-number" }),
      position({ id: "late", resolvedAt: "2026-08-10T00:00:00.001Z" }),
    ];

    expect(scoreCompetition(states, window)[0]).toMatchObject({
      scoreUsd: "0",
      winningPositions: 0,
      lastScoringWinAt: null,
      isPrizePosition: false,
    });
  });

  it("counts duplicate position records only once", () => {
    const duplicate = position();

    expect(scoreCompetition([duplicate, duplicate], window)[0]).toMatchObject({
      scoreUsd: "10.25",
      winningPositions: 1,
    });
  });

  it("ranks by score, then by who reached an equal score first", () => {
    const leaderboard = scoreCompetition(
      [
        position({
          id: "trader-b-win",
          participant: { id: "trader-b", displayLabel: "Trader B" },
          resolvedAt: "2026-08-06T00:00:00.000Z",
        }),
        position({
          id: "trader-a-win",
          participant: { id: "trader-a", displayLabel: "Trader A" },
          resolvedAt: "2026-08-05T00:00:00.000Z",
        }),
        position({
          id: "trader-c-win",
          participant: { id: "trader-c", displayLabel: "Trader C" },
          realizedPnlUsd: "50",
        }),
      ],
      window,
    );

    expect(leaderboard.map((entry) => entry.participant.id)).toEqual([
      "trader-c",
      "trader-a",
      "trader-b",
    ]);
    expect(leaderboard.map((entry) => entry.isPrizePosition)).toEqual([true, true, false]);
  });

  it("rejects invalid competition configuration", () => {
    expect(() =>
      scoreCompetition([], { ...window, endsAt: window.startsAt }),
    ).toThrow("Competition scoring window is invalid.");
    expect(() => scoreCompetition([], { ...window, prizeCount: -1 })).toThrow(
      "Competition prize count is invalid.",
    );
  });
});
