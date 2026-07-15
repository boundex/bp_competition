import Image from "next/image";
import type { CompetitionSummary } from "./types";

interface CompetitionRulesProps {
  competition: CompetitionSummary;
}

const rules = [
  {
    number: "01",
    title: "One-week window",
    description:
      "Only positions that resolve during the published competition window are included.",
  },
  {
    number: "02",
    title: "Winning PnL scores",
    description:
      "Each winning position adds its payout minus stake in USD notional to your score.",
  },
  {
    number: "03",
    title: "Losses never subtract",
    description:
      "Losing positions score zero, so a loss can never reduce points already earned.",
  },
  {
    number: "04",
    title: "Trade through Binary Perps",
    description:
      "Eligible positions must be opened through Binary Perps using its dedicated wallet.",
  },
] as const;

const trophyImages = [
  "/trophies/bound-bunny-01.jpeg",
  "/trophies/bound-bunny-02.jpeg",
  "/trophies/bound-bunny-03.jpeg",
  "/trophies/bound-bunny-04.jpeg",
  "/trophies/bound-bunny-05.jpeg",
] as const;

export function CompetitionRules({ competition }: CompetitionRulesProps) {
  return (
    <section className="rules-section" aria-labelledby="rules-title">
      <div className="rules-intro">
        <p className="section-eyebrow">How it works</p>
        <h2 id="rules-title">Simple rules. Every win counts.</h2>
        <p>
          Compete on realized winnings while keeping every result transparent
          and easy to verify.
        </p>

        <div className="score-formula" aria-label="Competition score formula">
          <span>Score per position</span>
          <strong>max(payout − stake, $0)</strong>
        </div>
      </div>

      <ol className="rules-grid">
        {rules.map((rule) => (
          <li key={rule.number}>
            <span>{rule.number}</span>
            <div>
              <strong>{rule.title}</strong>
              <p>{rule.description}</p>
            </div>
          </li>
        ))}
      </ol>

      <div className="prizes-section">
        <div className="prizes-heading">
          <div>
            <p className="section-eyebrow">The prize</p>
            <h3>Five winners. Five one-of-ones.</h3>
          </div>
          <p>
            Equal prizes with no tiers. Ordinals are airdropped to the five
            winning wallets at no cost after the competition closes.
          </p>
        </div>

        <div className="prize-grid" aria-label={`${competition.prizeCount} equal prizes`}>
          {trophyImages.slice(0, competition.prizeCount).map((image, index) => (
            <article className="prize-card" key={index}>
              <span className="prize-number">{String(index + 1).padStart(2, "0")}</span>
              <Image
                className="trophy-image"
                src={image}
                alt={`Bound Bunny prize ${index + 1}`}
                width={1310}
                height={1309}
                sizes="(max-width: 480px) 50vw, (max-width: 860px) 33vw, 20vw"
              />
              <strong>Bound Bunny</strong>
              <p>1-of-1 ordinal</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
