"use client";

import { useEffect, useState } from "react";
import type { CompetitionSummary } from "./types";

interface CompetitionStatusBannerProps {
  competition: CompetitionSummary;
}

interface CountdownValue {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

const countdownUnits: ReadonlyArray<{
  key: keyof CountdownValue;
  label: string;
}> = [
  { key: "days", label: "Days" },
  { key: "hours", label: "Hours" },
  { key: "minutes", label: "Minutes" },
  { key: "seconds", label: "Seconds" },
];

function getCountdown(target: string, now: number): CountdownValue {
  const remainingSeconds = Math.max(
    0,
    Math.floor((Date.parse(target) - now) / 1000),
  );

  return {
    days: Math.floor(remainingSeconds / 86_400),
    hours: Math.floor((remainingSeconds % 86_400) / 3_600),
    minutes: Math.floor((remainingSeconds % 3_600) / 60),
    seconds: remainingSeconds % 60,
  };
}

function formatCompetitionDate(value: string): string {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "UTC",
    timeZoneName: "short",
  }).format(new Date(value));
}

export function CompetitionStatusBanner({
  competition,
}: CompetitionStatusBannerProps) {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1_000);
    return () => window.clearInterval(timer);
  }, []);

  const target =
    competition.phase === "upcoming"
      ? competition.startsAt
      : competition.endsAt;
  const countdown = now === null ? null : getCountdown(target, now);
  const countdownHeading =
    competition.phase === "upcoming"
      ? "Competition starts in"
      : competition.phase === "live"
        ? "Competition ends in"
        : "Competition complete";
  const statusLabel =
    competition.phase === "upcoming"
      ? "Upcoming competition"
      : competition.phase === "live"
        ? "Competition live"
        : "Competition complete";

  return (
    <section className="competition-banner" aria-labelledby="competition-title">
      <div className="competition-copy">
        <div className="status-pill" data-phase={competition.phase}>
          <span className="status-dot" aria-hidden="true" />
          {statusLabel}
        </div>

        <p className="eyebrow">Binary Perps</p>
        <h1 id="competition-title">Trade your way to a Bound Bunny.</h1>
        <p className="competition-summary">
          One week. Five winners. Every profitable winning position moves you
          up the leaderboard.
        </p>

        <div className="competition-facts" aria-label="Competition highlights">
          <span>5 one-of-one prizes</span>
          <span>Wins-only scoring</span>
          <span>Open to everyone</span>
        </div>
      </div>

      <div className="countdown-panel">
        <div>
          <p className="countdown-kicker">{countdownHeading}</p>
          <p className="countdown-date">
            {formatCompetitionDate(target)}
          </p>
        </div>

        <div className="countdown-grid" aria-label={countdownHeading}>
          {countdownUnits.map(({ key, label }) => (
            <div className="countdown-unit" key={key}>
              <strong>
                {countdown === null
                  ? "--"
                  : String(countdown[key]).padStart(2, "0")}
              </strong>
              <span>{label}</span>
            </div>
          ))}
        </div>

        <div className="prize-note">
          <span className="prize-mark" aria-hidden="true">5</span>
          <div>
            <strong>Five equal prizes</strong>
            <p>Each winner receives a 1-of-1 Bound Bunny ordinal.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
