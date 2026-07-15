export type CompetitionPhase = "upcoming" | "live" | "completed";

export interface CompetitionSummary {
  id: string;
  title: string;
  phase: CompetitionPhase;
  startsAt: string;
  endsAt: string;
  prizeCount: number;
  prizeName: string;
  scoringDescription: string;
  updatedAt: string;
}

export interface CompetitionParticipant {
  id: string;
  displayLabel: string;
}

export interface LeaderboardEntry {
  rank: number;
  participant: CompetitionParticipant;
  scoreUsd: string;
  winningPositions: number;
  lastScoringWinAt: string | null;
  isPrizePosition: boolean;
}

export interface CompetitionDashboardData {
  competition: CompetitionSummary;
  leaderboard: readonly LeaderboardEntry[];
  totalParticipants: number;
}

export interface CompetitionDataSource {
  getDashboard(): Promise<CompetitionDashboardData>;
}

export interface CompetitionScoringPosition {
  id: string;
  participant: CompetitionParticipant;
  state: "proposed" | "active" | "won" | "lost" | "cashed_out" | "voided" | "aborted";
  resolvedAt: string | null;
  realizedPnlUsd: string | null;
}

export interface CompetitionScoringWindow {
  startsAt: string;
  endsAt: string;
  prizeCount: number;
}

export type CompetitionMockScenario =
  | "upcoming"
  | "live-empty"
  | "live"
  | "completed";
