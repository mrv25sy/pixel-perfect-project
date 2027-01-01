import { describe, expect, it } from "vitest";
import { mockOrders, splitTripCost } from "@/lib/dispatch";

describe("Dispatch trip cost", () => {
  it("splits by item count, not order count", () => {
    expect(splitTripCost(mockOrders.slice(0, 2), 9000)).toEqual({ vice: 6000, bahaa: 3000, totalItems: 3 });
  });
  it("allocates only to the selected fund", () => {
    expect(splitTripCost(mockOrders.filter((order) => order.fund === "bahaa"), 9000)).toEqual({ vice: 0, bahaa: 9000, totalItems: 3 });
  });
  it("keeps rounded allocations equal to the total trip cost", () => {
    const split = splitTripCost(mockOrders.slice(0, 2), 10000);
    expect(split.vice + split.bahaa).toBe(10000);
  });
  it("does not allocate an empty selection or invalid cost", () => {
    expect(splitTripCost([], 9000).vice).toBe(0);
    expect(splitTripCost(mockOrders, -1).bahaa).toBe(0);
  });
});