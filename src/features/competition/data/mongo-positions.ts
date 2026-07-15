import "server-only";

import type { Filter } from "mongodb";
import type { CompetitionScoringPosition, CompetitionScoringWindow } from "../types";
import {
  mapWhichFirstPosition,
  type CompetitionDataIssue,
  type WhichFirstPositionDocument,
} from "./map-which-first-position";
import { getCompetitionMongoClient } from "./mongo-client";

export interface CompetitionPositionLoadResult {
  positions: readonly CompetitionScoringPosition[];
  issues: readonly CompetitionDataIssue[];
}

export function buildCompetitionPositionFilter(
  window: Pick<CompetitionScoringWindow, "startsAt" | "endsAt">,
): Filter<WhichFirstPositionDocument> {
  const startsAt = new Date(window.startsAt);
  const endsAt = new Date(window.endsAt);
  if (
    !Number.isFinite(startsAt.getTime()) ||
    !Number.isFinite(endsAt.getTime()) ||
    startsAt >= endsAt
  ) {
    throw new Error("Competition data window is invalid.");
  }

  return {
    $or: [
      { activatedAt: { $gte: startsAt, $lt: endsAt } },
      { resolvedAt: { $gte: startsAt, $lt: endsAt } },
    ],
  } as Filter<WhichFirstPositionDocument>;
}

export async function loadCompetitionPositions(
  window: Pick<CompetitionScoringWindow, "startsAt" | "endsAt">,
): Promise<CompetitionPositionLoadResult> {
  const client = await getCompetitionMongoClient();
  const database = client.db(process.env.DATABASE_NAME || undefined);
  const collectionName = process.env.WHICH_FIRST_COLLECTION || "which_firsts";
  const documents = await database
    .collection<WhichFirstPositionDocument>(collectionName)
    .find(buildCompetitionPositionFilter(window), {
      projection: {
        _id: 1,
        accountId: 1,
        evmAddress: 1,
        state: 1,
        activatedAt: 1,
        resolvedAt: 1,
        "actuals.netProceeds": 1,
      },
      sort: { activatedAt: 1, resolvedAt: 1, _id: 1 },
      maxTimeMS: 10_000,
    })
    .toArray();

  const positions: CompetitionScoringPosition[] = [];
  const issues: CompetitionDataIssue[] = [];
  for (const document of documents) {
    const mapped = mapWhichFirstPosition(document);
    if (mapped.position) positions.push(mapped.position);
    issues.push(...mapped.issues);
  }

  return { positions, issues };
}
