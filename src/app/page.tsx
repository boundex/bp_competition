import { CompetitionDashboardError } from "@/features/competition/competition-dashboard-error";
import { CompetitionLeaderboard } from "@/features/competition/competition-leaderboard";
import { ApiCompetitionDataSource } from "@/features/competition/data/api-dashboard-source";
import { CompetitionRules } from "@/features/competition/competition-rules";
import { CompetitionStatusBanner } from "@/features/competition/competition-status-banner";
import type { CompetitionDashboardData } from "@/features/competition/types";

export default async function Home() {
  const competitionApiUrl = process.env.COMPETITION_API_URL;
  let data: CompetitionDashboardData | null = null;

  if (competitionApiUrl) {
    try {
      data = await new ApiCompetitionDataSource(competitionApiUrl).getDashboard();
    } catch (error) {
      console.error(
        "Competition BE API source failed.",
        error instanceof Error ? error.name : "UnknownError",
      );
    }
  }

  return (
    <main className="relative min-h-screen overflow-hidden px-5 py-16 sm:px-8">
      <div className="page-glow" aria-hidden="true" />
      <div className="page-grid" aria-hidden="true" />
      <div className="relative mx-auto flex w-full max-w-6xl flex-col gap-14">
        {data ? (
          <>
            <div className="status-pill w-fit" data-phase="live">
              <span className="status-dot" aria-hidden="true" />
              Live BE API
            </div>
            <CompetitionStatusBanner competition={data.competition} />
            <CompetitionLeaderboard data={data} />
            <CompetitionRules competition={data.competition} />
          </>
        ) : (
          <CompetitionDashboardError />
        )}
      </div>
    </main>
  );
}
