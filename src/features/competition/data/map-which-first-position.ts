import Decimal from "decimal.js";
import type { CompetitionScoringPosition } from "../types";

const WHICH_FIRST_STATES = new Set<CompetitionScoringPosition["state"]>([
  "proposed",
  "active",
  "won",
  "lost",
  "cashed_out",
  "voided",
  "aborted",
]);

export type CompetitionDataIssueCode =
  | "invalid_position"
  | "missing_net_proceeds"
  | "invalid_net_proceeds";

export interface CompetitionDataIssue {
  positionId: string;
  code: CompetitionDataIssueCode;
}

export interface WhichFirstPositionDocument {
  _id?: unknown;
  accountId?: unknown;
  evmAddress?: unknown;
  state?: unknown;
  resolvedAt?: unknown;
  actuals?: { netProceeds?: unknown } | null;
}

export interface MappedCompetitionPosition {
  position: CompetitionScoringPosition | null;
  issues: readonly CompetitionDataIssue[];
}

function positionId(value: unknown): string {
  if (typeof value === "string" && value.length > 0) return value;
  if (value && typeof value === "object" && "toHexString" in value) {
    const toHexString = (value as { toHexString?: unknown }).toHexString;
    if (typeof toHexString === "function") return String(toHexString.call(value));
  }
  return "unknown";
}

function resolvedAt(value: unknown): string | null | undefined {
  if (value === null || value === undefined) return null;
  const date = value instanceof Date ? value : typeof value === "string" ? new Date(value) : null;
  if (!date || !Number.isFinite(date.getTime())) return undefined;
  return date.toISOString();
}

export function maskEvmAddress(address: string): string {
  if (address.length <= 12) return address;
  return `${address.slice(0, 6)}…${address.slice(-4)}`;
}

function netProceeds(value: unknown): { value: string | null; issue?: CompetitionDataIssueCode } {
  if (value === null || value === undefined || value === "") {
    return { value: null, issue: "missing_net_proceeds" };
  }
  if (typeof value !== "string") return { value: null, issue: "invalid_net_proceeds" };

  try {
    const parsed = new Decimal(value);
    if (!parsed.isFinite()) return { value: null, issue: "invalid_net_proceeds" };
    return { value: parsed.toString() };
  } catch {
    return { value: null, issue: "invalid_net_proceeds" };
  }
}

export function mapWhichFirstPosition(
  document: WhichFirstPositionDocument,
): MappedCompetitionPosition {
  const id = positionId(document._id);
  const accountId = typeof document.accountId === "string" ? document.accountId.trim() : "";
  const evmAddress = typeof document.evmAddress === "string" ? document.evmAddress.trim() : "";
  const state = document.state;
  const resolved = resolvedAt(document.resolvedAt);

  if (
    id === "unknown" ||
    !accountId ||
    !evmAddress ||
    typeof state !== "string" ||
    !WHICH_FIRST_STATES.has(state as CompetitionScoringPosition["state"]) ||
    resolved === undefined
  ) {
    return { position: null, issues: [{ positionId: id, code: "invalid_position" }] };
  }

  const proceeds = netProceeds(document.actuals?.netProceeds);
  const issues: CompetitionDataIssue[] = [];
  if (state === "won" && resolved !== null && proceeds.issue) {
    issues.push({ positionId: id, code: proceeds.issue });
  }

  return {
    position: {
      id,
      participant: {
        id: accountId,
        displayLabel: maskEvmAddress(evmAddress),
      },
      state: state as CompetitionScoringPosition["state"],
      resolvedAt: resolved,
      realizedPnlUsd: proceeds.value,
    },
    issues,
  };
}
