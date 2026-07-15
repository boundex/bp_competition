export function CompetitionDashboardSkeleton() {
  return (
    <div className="dashboard-skeleton" aria-busy="true" aria-label="Loading competition">
      <div className="skeleton-banner">
        <div className="skeleton-copy">
          <span className="skeleton-line skeleton-pill" />
          <span className="skeleton-line skeleton-eyebrow" />
          <span className="skeleton-line skeleton-title" />
          <span className="skeleton-line skeleton-title skeleton-title-short" />
          <span className="skeleton-line skeleton-body" />
        </div>
        <div className="skeleton-countdown">
          <span className="skeleton-line skeleton-body" />
          <div className="skeleton-countdown-grid">
            {Array.from({ length: 4 }, (_, index) => (
              <span className="skeleton-countdown-unit" key={index} />
            ))}
          </div>
        </div>
      </div>
      <div className="skeleton-table">
        <span className="skeleton-line skeleton-heading" />
        {Array.from({ length: 6 }, (_, index) => (
          <span className="skeleton-table-row" key={index} />
        ))}
      </div>
    </div>
  );
}
