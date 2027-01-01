import { describe, expect, it } from "vitest";
import { type DispatchOrder, mockOrders, splitTripCost } from "@/lib/dispatch";

const fixtureOrders: DispatchOrder[] = [
  { id: "test-vice", fund: "vice", customer: "Test", product: "Test", items: 2, amount: 0 },
  { id: "test-bahaa", fund: "bahaa", customer: "Test", product: "Test", items: 1, amount: 0 },
  { id: "test-bahaa-2", fund: "bahaa", customer: "Test", product: "Test", items: 2, amount: 0 },
];

describe("Dispatch trip cost", () => {
  it("starts with no sample orders", () => {
    expect(mockOrders).toEqual([]);
  });
  it("splits by item count, not order count", () => {
    expect(splitTripCost(fixtureOrders.slice(0, 2), 9000)).toEqual({ vice: 6000, bahaa: 3000, totalItems: 3 });
  });
  it("allocates only to the selected fund", () => {
    expect(splitTripCost(fixtureOrders.filter((order) => order.fund === "bahaa"), 9000)).toEqual({ vice: 0, bahaa: 9000, totalItems: 3 });
  });
  it("keeps rounded allocations equal to the total trip cost", () => {
    const split = splitTripCost(fixtureOrders.slice(0, 2), 10000);
    expect(split.vice + split.bahaa).toBe(10000);
  });
  it("does not allocate an empty selection or invalid cost", () => {
    expect(splitTripCost([], 9000).vice).toBe(0);
    expect(splitTripCost(fixtureOrders, -1).bahaa).toBe(0);
  });
});