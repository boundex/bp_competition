import type { CompetitionDashboardData, CompetitionDataSource, LeaderboardEntry } from "../types";
import {
  competitionPhase,
  getCompetitionRuntimeConfig,
  type CompetitionRuntimeConfig,
} from "./competition-config";

// radfi-be caps pageSize at 100; the FE renders the whole board, so we page through and concatenate.
const PAGE_SIZE = 100;

// radfi-be wraps responses in BaseResponseDto: the leaderboard page lives under `data`, pagination
// under the top-level `metaData`. The BE owns NO competition config — the FE passes the scoring window
// + prizeCount and builds the competition summary itself.
interface CompetitionApiResponse {
  data: { items: LeaderboardEntry[]; totalParticipants: number };
  metaData: { totalItems: number; currentPage: number; pageSize: number; totalPages: number };
}

/**
 * Official public BE connector — GET /api/which-first/competition/current. The FE owns the competition
 * config (`getCompetitionRuntimeConfig`) and passes `startsAt`/`endsAt`/`prizeCount` to the BE, which
 * returns only the ranked leaderboard page. This assembles the FE's single `CompetitionDashboardData`.
 */
export class ApiCompetitionDataSource implements CompetitionDataSource {
  constructor(private readonly endpoint: string) {}

  async getDashboard(): Promise<CompetitionDashboardData> {
    const config = getCompetitionRuntimeConfig();
    const first = await this.fetchPage(config, 1);
    const leaderboard: LeaderboardEntry[] = [...first.data.items];
    for (let page = 2; page <= first.metaData.totalPages; page += 1) {
      const next = await this.fetchPage(config, page);
      leaderboard.push(...next.data.items);
    }
    const now = new Date();
    return {
      competition: { ...config, phase: competitionPhase(config, now), updatedAt: now.toISOString() },
      leaderboard,
      totalParticipants: first.data.totalParticipants,
    };
  }

  private async fetchPage(
    config: CompetitionRuntimeConfig,
    page: number,
  ): Promise<CompetitionApiResponse> {
    const url = new URL(this.endpoint);
    url.searchParams.set("startsAt", config.startsAt);
    url.searchParams.set("endsAt", config.endsAt);
    url.searchParams.set("prizeCount", String(config.prizeCount));
    url.searchParams.set("page", String(page));
    url.searchParams.set("pageSize", String(PAGE_SIZE));

    const response = await fetch(url, { cache: "no-store" });
    if (!response.ok) {
      throw new Error(`Competition API responded ${response.status}`);
    }

    const body = (await response.json()) as Partial<CompetitionApiResponse>;
    if (!Array.isArray(body?.data?.items) || !body.metaData) {
      throw new Error("Competition API returned an unexpected shape.");
    }
    return body as CompetitionApiResponse;
  }
}
