import { scoreCompetition } from "../scoring";
import type { CompetitionDashboardData, CompetitionScoringPosition } from "../types";
import { competitionPhase, type CompetitionRuntimeConfig } from "./competition-config";

export function buildCompetitionDashboardData(
  config: CompetitionRuntimeConfig,
  positions: readonly CompetitionScoringPosition[],
  now = new Date(),
): CompetitionDashboardData {
  const leaderboard = scoreCompetition(positions, config);

  return {
    competition: {
      ...config,
      phase: competitionPhase(config, now),
      updatedAt: now.toISOString(),
    },
    leaderboard,
    totalParticipants: leaderboard.length,
  };
}
