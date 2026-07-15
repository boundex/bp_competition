import { describe, expect, it } from "vitest";
import { mapWhichFirstPosition, maskEvmAddress } from "../data/map-which-first-position";

describe("Which First competition data adapter", () => {
  it("maps a winning record using account identity and authoritative net proceeds", () => {
    const result = mapWhichFirstPosition({
      _id: "position-1",
      accountId: "account-1",
      evmAddress: "0x1234567890abcdef1234567890abcdef1234abcd",
      state: "won",
      resolvedAt: new Date("2026-08-05T12:00:00.000Z"),
      actuals: { netProceeds: "12.3400" },
    });

    expect(result.issues).toEqual([]);
    expect(result.position).toEqual({
      id: "position-1",
      participant: { id: "account-1", displayLabel: "0x1234…abcd" },
      state: "won",
      resolvedAt: "2026-08-05T12:00:00.000Z",
      realizedPnlUsd: "12.34",
    });
  });

  it("fails closed and reports a winning record with missing proceeds", () => {
    const result = mapWhichFirstPosition({
      _id: "position-2",
      accountId: "account-2",
      evmAddress: "0xabcdefabcdefabcdefabcdefabcdefabcdefabcd",
      state: "won",
      resolvedAt: "2026-08-05T12:00:00.000Z",
      actuals: { netProceeds: null },
    });

    expect(result.position?.realizedPnlUsd).toBeNull();
    expect(result.issues).toEqual([
      { positionId: "position-2", code: "missing_net_proceeds" },
    ]);
  });

  it("does not flag missing proceeds for non-winning positions", () => {
    const result = mapWhichFirstPosition({
      _id: "position-3",
      accountId: "account-3",
      evmAddress: "0xabcdefabcdefabcdefabcdefabcdefabcdefabcd",
      state: "lost",
      resolvedAt: "2026-08-05T12:00:00.000Z",
      actuals: { netProceeds: null },
    });

    expect(result.issues).toEqual([]);
    expect(result.position?.realizedPnlUsd).toBeNull();
  });

  it("rejects malformed identity or lifecycle data", () => {
    const result = mapWhichFirstPosition({
      _id: "position-4",
      accountId: "",
      evmAddress: "0xabc",
      state: "mystery",
      resolvedAt: "not-a-date",
    });

    expect(result.position).toBeNull();
    expect(result.issues).toEqual([{ positionId: "position-4", code: "invalid_position" }]);
  });

  it("masks normal addresses without damaging short fallback labels", () => {
    expect(maskEvmAddress("0x1234567890abcdef")).toBe("0x1234…cdef");
    expect(maskEvmAddress("short")).toBe("short");
  });
});
