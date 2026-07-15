import type {
  CompetitionDashboardData,
  CompetitionMockScenario,
  CompetitionPhase,
  LeaderboardEntry,
} from "./types";

const STARTS_AT = "2026-08-03T00:00:00.000Z";
const ENDS_AT = "2026-08-10T00:00:00.000Z";

function competition(
  phase: CompetitionPhase,
  updatedAt: string,
  startsAt = STARTS_AT,
  endsAt = ENDS_AT,
): CompetitionDashboardData["competition"] {
  return {
    id: "binary-perps-2026-08",
    title: "Binary Perps Trading Competition",
    phase,
    startsAt,
    endsAt,
    prizeCount: 5,
    prizeName: "1-of-1 Bound Bunny ordinal",
    scoringDescription:
      "Sum of realized profit from winning positions resolved during the competition window.",
    updatedAt,
  };
}

const liveLeaderboard: readonly LeaderboardEntry[] = [
  {
    rank: 1,
    participant: { id: "participant-1", displayLabel: "0x71C4...9A2F" },
    scoreUsd: "8421.37",
    winningPositions: 18,
    lastScoringWinAt: "2026-07-13T10:31:05.000Z",
    isPrizePosition: true,
  },
  {
    rank: 2,
    participant: { id: "participant-2", displayLabel: "0xB8E2...44D1" },
    scoreUsd: "6975.10",
    winningPositions: 14,
    lastScoringWinAt: "2026-07-13T10:28:42.000Z",
    isPrizePosition: true,
  },
  {
    rank: 3,
    participant: { id: "participant-3", displayLabel: "0x2F91...E870" },
    scoreUsd: "5120.86",
    winningPositions: 11,
    lastScoringWinAt: "2026-07-13T10:26:18.000Z",
    isPrizePosition: true,
  },
  {
    rank: 4,
    participant: { id: "participant-4", displayLabel: "0xA603...19BC" },
    scoreUsd: "4388.02",
    winningPositions: 9,
    lastScoringWinAt: "2026-07-13T10:21:54.000Z",
    isPrizePosition: true,
  },
  {
    rank: 5,
    participant: { id: "participant-5", displayLabel: "0xD04A...7F31" },
    scoreUsd: "3912.44",
    winningPositions: 8,
    lastScoringWinAt: "2026-07-13T10:17:03.000Z",
    isPrizePosition: true,
  },
  {
    rank: 6,
    participant: { id: "participant-6", displayLabel: "0x49BE...C205" },
    scoreUsd: "3640.19",
    winningPositions: 10,
    lastScoringWinAt: "2026-07-13T10:12:47.000Z",
    isPrizePosition: false,
  },
  {
    rank: 7,
    participant: { id: "participant-7", displayLabel: "0x930F...621A" },
    scoreUsd: "2985.73",
    winningPositions: 7,
    lastScoringWinAt: "2026-07-13T10:08:26.000Z",
    isPrizePosition: false,
  },
  {
    rank: 8,
    participant: { id: "participant-8", displayLabel: "0x18D7...B449" },
    scoreUsd: "2411.08",
    winningPositions: 6,
    lastScoringWinAt: "2026-07-13T10:02:11.000Z",
    isPrizePosition: false,
  },
];

export const competitionMockScenarios = {
  upcoming: {
    competition: competition("upcoming", "2026-08-02T12:00:00.000Z"),
    leaderboard: [],
    totalParticipants: 0,
  },
  "live-empty": {
    competition: competition(
      "live",
      "2026-07-13T10:32:00.000Z",
      "2026-07-10T00:00:00.000Z",
      "2026-07-17T00:00:00.000Z",
    ),
    leaderboard: [],
    totalParticipants: 0,
  },
  live: {
    competition: competition(
      "live",
      "2026-07-13T10:32:00.000Z",
      "2026-07-10T00:00:00.000Z",
      "2026-07-17T00:00:00.000Z",
    ),
    leaderboard: liveLeaderboard,
    totalParticipants: 247,
  },
  completed: {
    competition: competition(
      "completed",
      "2026-06-08T00:00:30.000Z",
      "2026-06-01T00:00:00.000Z",
      "2026-06-08T00:00:00.000Z",
    ),
    leaderboard: liveLeaderboard.map((entry) => ({
      ...entry,
      lastScoringWinAt: entry.lastScoringWinAt?.replace(
        "2026-07-13",
        "2026-06-07",
      ) ?? null,
    })),
    totalParticipants: 604,
  },
} satisfies Record<CompetitionMockScenario, CompetitionDashboardData>;

export function getCompetitionMock(
  scenario: CompetitionMockScenario,
): CompetitionDashboardData {
  return competitionMockScenarios[scenario];
}
