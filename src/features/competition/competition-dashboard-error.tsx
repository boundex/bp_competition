import Link from "next/link";

export function CompetitionDashboardError() {
  return (
    <section className="dashboard-feedback" role="alert">
      <span className="feedback-mark" aria-hidden="true">!</span>
      <p className="section-eyebrow">Connection interrupted</p>
      <h1>We couldn&apos;t load the competition.</h1>
      <p>
        The leaderboard may be temporarily unavailable. Your trades and score
        are not affected.
      </p>
      <Link className="feedback-action" href="/">
        Try again
      </Link>
    </section>
  );
}
