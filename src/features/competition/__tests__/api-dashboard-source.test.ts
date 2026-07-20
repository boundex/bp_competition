import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ApiCompetitionDataSource } from "../data/api-dashboard-source";
import type { LeaderboardEntry } from "../types";

const ENDPOINT = "https://be.test/api/which-first/competition/current";
const STARTS_AT = "2026-08-03T00:00:00.000Z";
const ENDS_AT = "2026-08-10T00:00:00.000Z";

function entry(rank: number): LeaderboardEntry {
  return {
    rank,
    participant: { id: `id-${rank}`, displayLabel: `0x000${rank}…f00${rank}` },
    scoreUsd: `${100 - rank}`,
    winningPositions: rank,
    lastScoringWinAt: null,
    isPrizePosition: rank <= 5,
  };
}

// The BE returns leaderboard only (no competition summary) wrapped in BaseResponseDto.
function pageBody(
  items: LeaderboardEntry[],
  meta: { currentPage: number; totalPages: number; totalItems: number },
) {
  return {
    code: 200,
    data: { items, totalParticipants: meta.totalItems },
    metaData: { totalItems: meta.totalItems, currentPage: meta.currentPage, pageSize: 100, totalPages: meta.totalPages },
  };
}

const okResponse = (body: unknown) => ({ ok: true, status: 200, json: async () => body }) as Response;

beforeEach(() => {
  // The FE owns the competition config; getCompetitionRuntimeConfig reads the window from env.
  vi.stubEnv("COMPETITION_STARTS_AT", STARTS_AT);
  vi.stubEnv("COMPETITION_ENDS_AT", ENDS_AT);
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

describe("ApiCompetitionDataSource", () => {
  it("builds the competition summary from FE config, maps BE items, passes window + prizeCount", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(okResponse(pageBody([entry(1), entry(2)], { currentPage: 1, totalPages: 1, totalItems: 2 })));
    vi.stubGlobal("fetch", fetchMock);

    const data = await new ApiCompetitionDataSource(ENDPOINT).getDashboard();

    expect(data.leaderboard.map((row) => row.rank)).toEqual([1, 2]);
    expect(data.totalParticipants).toBe(2);
    // Competition summary comes from the FE config, not the BE response.
    expect(data.competition.startsAt).toBe(STARTS_AT);
    expect(data.competition.endsAt).toBe(ENDS_AT);
    expect(data.competition.prizeCount).toBe(5);
    expect(["upcoming", "live", "completed"]).toContain(data.competition.phase);
    // The window + prizeCount are sent to the BE.
    const url = fetchMock.mock.calls[0][0] as URL;
    expect(url.searchParams.get("startsAt")).toBe(STARTS_AT);
    expect(url.searchParams.get("endsAt")).toBe(ENDS_AT);
    expect(url.searchParams.get("prizeCount")).toBe("5");
    expect(url.searchParams.get("pageSize")).toBe("100");
  });

  it("loops every page and concatenates in global-rank order", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(okResponse(pageBody([entry(1), entry(2)], { currentPage: 1, totalPages: 3, totalItems: 6 })))
      .mockResolvedValueOnce(okResponse(pageBody([entry(3), entry(4)], { currentPage: 2, totalPages: 3, totalItems: 6 })))
      .mockResolvedValueOnce(okResponse(pageBody([entry(5), entry(6)], { currentPage: 3, totalPages: 3, totalItems: 6 })));
    vi.stubGlobal("fetch", fetchMock);

    const data = await new ApiCompetitionDataSource(ENDPOINT).getDashboard();

    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(data.leaderboard.map((row) => row.rank)).toEqual([1, 2, 3, 4, 5, 6]);
    const requestedPages = fetchMock.mock.calls.map((call) => (call[0] as URL).searchParams.get("page"));
    expect(requestedPages).toEqual(["1", "2", "3"]);
  });

  it("throws on a non-ok response", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, status: 503, json: async () => ({}) } as Response));
    await expect(new ApiCompetitionDataSource(ENDPOINT).getDashboard()).rejects.toThrow("503");
  });

  it("throws on an unexpected response shape", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(okResponse({ data: {} })));
    await expect(new ApiCompetitionDataSource(ENDPOINT).getDashboard()).rejects.toThrow("unexpected shape");
  });
});
