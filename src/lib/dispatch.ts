export type DispatchOrder = { id: string; fund: "vice" | "bahaa"; customer: string; product: string; items: number; amount: number };

export const mockOrders: DispatchOrder[] = [];

export function splitTripCost(orders: DispatchOrder[], cost: number) {
  const totalItems = orders.reduce((sum, order) => sum + order.items, 0);
  if (!totalItems || !Number.isFinite(cost) || cost <= 0) return { vice: 0, bahaa: 0, totalItems };
  const viceItems = orders.filter((order) => order.fund === "vice").reduce((sum, order) => sum + order.items, 0);
  const vice = Math.round(cost * viceItems / totalItems);
  return { vice, bahaa: cost - vice, totalItems };
}