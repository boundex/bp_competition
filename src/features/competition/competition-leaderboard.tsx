import type { CompetitionDashboardData } from "./types";

interface CompetitionLeaderboardProps {
  data: CompetitionDashboardData;
}

function formatScore(scoreUsd: string): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(scoreUsd));
}

function formatUpdatedAt(value: string): string {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "UTC",
    timeZoneName: "short",
  }).format(new Date(value));
}

export function CompetitionLeaderboard({
  data,
}: CompetitionLeaderboardProps) {
  const { phase } = data.competition;
  const eyebrow =
    phase === "completed"
      ? "Final standings"
      : phase === "upcoming"
        ? "Standings open soon"
        : "Live standings";
  const emptyMessage =
    phase === "upcoming"
      ? "The leaderboard will open when the competition begins."
      : "No positions have resolved yet. The first winning trade will take the lead.";

  return (
    <section className="leaderboard-section" aria-labelledby="leaderboard-title">
      <div className="leaderboard-heading">
        <div>
          <p className="section-eyebrow">{eyebrow}</p>
          <h2 id="leaderboard-title">Leaderboard</h2>
        </div>
        <div className="leaderboard-meta">
          <strong>{data.totalParticipants.toLocaleString("en-US")}</strong>
          <span>participants</span>
          <small>Updated {formatUpdatedAt(data.competition.updatedAt)}</small>
        </div>
      </div>

      {data.leaderboard.length === 0 ? (
        <div className="leaderboard-empty">
          <span className="empty-rank" aria-hidden="true">#</span>
          <strong>No standings yet</strong>
          <p>{emptyMessage}</p>
        </div>
      ) : (
        <div className="leaderboard-table-wrap">
          <table className="leaderboard-table">
          <thead>
            <tr>
              <th scope="col">Rank</th>
              <th scope="col">Trader</th>
              <th className="wins-column" scope="col">Winning positions</th>
              <th className="score-column" scope="col">Score</th>
            </tr>
          </thead>
          <tbody>
            {data.leaderboard.map((entry) => (
              <tr
                className={entry.isPrizePosition ? "prize-row" : undefined}
                key={entry.participant.id}
              >
                <td>
                  <span className="rank-value">{entry.rank}</span>
                </td>
                <td>
                  <div className="trader-cell">
                    <span className="trader-avatar" aria-hidden="true">
                      {entry.participant.displayLabel.slice(2, 4)}
                    </span>
                    <strong>{entry.participant.displayLabel}</strong>
                    {entry.isPrizePosition && (
                      <span className="prize-badge">Prize position</span>
                    )}
                  </div>
                </td>
                <td className="wins-column">{entry.winningPositions}</td>
                <td className="score-column">
                  <strong>{formatScore(entry.scoreUsd)}</strong>
                </td>
              </tr>
            ))}
          </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
