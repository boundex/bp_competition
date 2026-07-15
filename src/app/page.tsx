import { CompetitionDashboardError } from "@/features/competition/competition-dashboard-error";
import { CompetitionDashboardSkeleton } from "@/features/competition/competition-dashboard-skeleton";
import { CompetitionLeaderboard } from "@/features/competition/competition-leaderboard";
import { MongoCompetitionDataSource } from "@/features/competition/data/mongo-dashboard-source";
import { getCompetitionMock } from "@/features/competition/mock-data";
import { CompetitionRules } from "@/features/competition/competition-rules";
import { CompetitionStatusBanner } from "@/features/competition/competition-status-banner";
import type {
  CompetitionDashboardData,
  CompetitionMockScenario,
} from "@/features/competition/types";

type DashboardPreviewScenario = CompetitionMockScenario | "loading" | "error";

interface HomeProps {
  searchParams: Promise<{
    scenario?: string | string[];
    source?: string | string[];
  }>;
}

const previewScenarios = new Set<DashboardPreviewScenario>([
  "upcoming",
  "live-empty",
  "live",
  "completed",
  "loading",
  "error",
]);

function getPreviewScenario(value: string | string[] | undefined): DashboardPreviewScenario {
  const scenario = Array.isArray(value) ? value[0] : value;
  return scenario && previewScenarios.has(scenario as DashboardPreviewScenario)
    ? (scenario as DashboardPreviewScenario)
    : "live";
}

export default async function Home({ searchParams }: HomeProps) {
  const params = await searchParams;
  const scenario = getPreviewScenario(params.scenario);
  const requestedSource = Array.isArray(params.source) ? params.source[0] : params.source;
  const isDatabasePreview =
    process.env.NODE_ENV === "development" && requestedSource === "database";
  let databasePreviewFailed = false;
  let data: CompetitionDashboardData | null = null;

  if (isDatabasePreview) {
    try {
      data = await new MongoCompetitionDataSource().getDashboard();
    } catch (error) {
      databasePreviewFailed = true;
      console.error(
        "Local competition database preview failed.",
        error instanceof Error ? error.name : "UnknownError",
      );
    }
  } else if (scenario !== "loading" && scenario !== "error") {
    data = getCompetitionMock(scenario);
  }

  return (
    <main className="relative min-h-screen overflow-hidden px-5 py-16 sm:px-8">
      <div className="page-glow" aria-hidden="true" />
      <div className="page-grid" aria-hidden="true" />
      <div className="relative mx-auto flex w-full max-w-6xl flex-col gap-14">
        {isDatabasePreview && !databasePreviewFailed ? (
          <div className="status-pill w-fit" data-phase="live">
            <span className="status-dot" aria-hidden="true" />
            Canary database preview
          </div>
        ) : null}
        {scenario === "loading" ? (
          <CompetitionDashboardSkeleton />
        ) : scenario === "error" || databasePreviewFailed || !data ? (
          <CompetitionDashboardError />
        ) : (
          <>
            <CompetitionStatusBanner competition={data.competition} />
            <CompetitionLeaderboard data={data} />
            <CompetitionRules competition={data.competition} />
          </>
        )}
      </div>
    </main>
  );
}
