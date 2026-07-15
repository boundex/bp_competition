import Decimal from "decimal.js";
import type {
  CompetitionParticipant,
  CompetitionScoringPosition,
  CompetitionScoringWindow,
  LeaderboardEntry,
} from "./types";

interface ParticipantScore {
  participant: CompetitionParticipant;
  score: Decimal;
  winningPositions: number;
  lastScoringWinAt: string | null;
}

function parseWindow(window: CompetitionScoringWindow) {
  const startsAt = Date.parse(window.startsAt);
  const endsAt = Date.parse(window.endsAt);

  if (!Number.isFinite(startsAt) || !Number.isFinite(endsAt) || startsAt >= endsAt) {
    throw new Error("Competition scoring window is invalid.");
  }

  if (!Number.isInteger(window.prizeCount) || window.prizeCount < 0) {
    throw new Error("Competition prize count is invalid.");
  }

  return { startsAt, endsAt };
}

function positivePnl(value: string | null): Decimal | null {
  if (value === null || value.trim() === "") return null;

  try {
    const pnl = new Decimal(value);
    return pnl.isFinite() && pnl.isPositive() ? pnl : null;
  } catch {
    return null;
  }
}

function compareScores(left: ParticipantScore, right: ParticipantScore): number {
  const scoreOrder = right.score.comparedTo(left.score);
  if (scoreOrder !== 0) return scoreOrder;

  if (left.lastScoringWinAt && right.lastScoringWinAt) {
    const reachedScoreOrder = Date.parse(left.lastScoringWinAt) - Date.parse(right.lastScoringWinAt);
    if (reachedScoreOrder !== 0) return reachedScoreOrder;
  }

  return left.participant.id.localeCompare(right.participant.id);
}

export function scoreCompetition(
  positions: readonly CompetitionScoringPosition[],
  window: CompetitionScoringWindow,
): readonly LeaderboardEntry[] {
  const { startsAt, endsAt } = parseWindow(window);
  const participants = new Map<string, ParticipantScore>();
  const seenPositionIds = new Set<string>();

  for (const position of positions) {
    if (seenPositionIds.has(position.id)) continue;
    seenPositionIds.add(position.id);

    const score = participants.get(position.participant.id) ?? {
      participant: position.participant,
      score: new Decimal(0),
      winningPositions: 0,
      lastScoringWinAt: null,
    };
    participants.set(position.participant.id, score);

    if (position.state !== "won" || position.resolvedAt === null) continue;

    const resolvedAt = Date.parse(position.resolvedAt);
    if (!Number.isFinite(resolvedAt) || resolvedAt < startsAt || resolvedAt >= endsAt) continue;

    const pnl = positivePnl(position.realizedPnlUsd);
    if (!pnl) continue;

    score.score = score.score.plus(pnl);
    score.winningPositions += 1;
    if (!score.lastScoringWinAt || resolvedAt > Date.parse(score.lastScoringWinAt)) {
      score.lastScoringWinAt = new Date(resolvedAt).toISOString();
    }
  }

  return [...participants.values()].sort(compareScores).map((score, index) => ({
    rank: index + 1,
    participant: score.participant,
    scoreUsd: score.score.toString(),
    winningPositions: score.winningPositions,
    lastScoringWinAt: score.lastScoringWinAt,
    isPrizePosition: index < window.prizeCount && score.score.gt(0),
  }));
}
