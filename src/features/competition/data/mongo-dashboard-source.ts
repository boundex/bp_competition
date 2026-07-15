import "server-only";

import type { CompetitionDataSource } from "../types";
import { buildCompetitionDashboardData } from "./build-dashboard-data";
import { getCompetitionRuntimeConfig } from "./competition-config";
import type { CompetitionDataIssue } from "./map-which-first-position";
import { loadCompetitionPositions } from "./mongo-positions";

function reportIssues(issues: readonly CompetitionDataIssue[]): void {
  if (issues.length === 0) return;

  const counts = Object.fromEntries(
    [...new Set(issues.map((issue) => issue.code))].map((code) => [
      code,
      issues.filter((issue) => issue.code === code).length,
    ]),
  );
  console.error("Competition data excluded one or more unsafe records.", counts);
}

export class MongoCompetitionDataSource implements CompetitionDataSource {
  async getDashboard() {
    const config = getCompetitionRuntimeConfig();
    const { positions, issues } = await loadCompetitionPositions(config);
    reportIssues(issues);
    return buildCompetitionDashboardData(config, positions);
  }
}
