import type { CompetitionSummary } from "../types";

export interface CompetitionRuntimeConfig {
  id: string;
  title: string;
  startsAt: string;
  endsAt: string;
  prizeCount: number;
  prizeName: string;
  scoringDescription: string;
}

function requiredEnvironmentDate(name: "COMPETITION_STARTS_AT" | "COMPETITION_ENDS_AT"): string {
  const value = process.env[name];
  if (!value || !Number.isFinite(Date.parse(value))) {
    throw new Error(`${name} must be configured as a valid ISO date.`);
  }
  return new Date(value).toISOString();
}

export function getCompetitionRuntimeConfig(): CompetitionRuntimeConfig {
  const startsAt = requiredEnvironmentDate("COMPETITION_STARTS_AT");
  const endsAt = requiredEnvironmentDate("COMPETITION_ENDS_AT");
  if (Date.parse(startsAt) >= Date.parse(endsAt)) {
    throw new Error("Competition start must be before its end.");
  }

  return {
    id: process.env.COMPETITION_ID || "binary-perps-trading-competition",
    title: process.env.COMPETITION_TITLE || "Binary Perps Trading Competition",
    startsAt,
    endsAt,
    prizeCount: 5,
    prizeName: "1-of-1 Bound Bunny ordinal",
    scoringDescription:
      "Sum of realized profit from winning positions resolved during the competition window.",
  };
}

export function competitionPhase(
  config: Pick<CompetitionRuntimeConfig, "startsAt" | "endsAt">,
  now: Date,
): CompetitionSummary["phase"] {
  const nowMs = now.getTime();
  if (!Number.isFinite(nowMs)) throw new Error("Competition clock is invalid.");
  if (nowMs < Date.parse(config.startsAt)) return "upcoming";
  if (nowMs >= Date.parse(config.endsAt)) return "completed";
  return "live";
}
