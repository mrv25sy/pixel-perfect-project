export type DispatchOrder = { id: string; fund: "vice" | "bahaa"; customer: string; product: string; items: number; amount: number };

export const mockOrders: DispatchOrder[] = [
  { id: "VC-1028", fund: "vice", customer: "Omar Khalil", product: "Essential oversized tee", items: 2, amount: 48000 },
  { id: "VB-0971", fund: "bahaa", customer: "Yara Hassan", product: "Vice x Bahaa heavyweight hoodie", items: 1, amount: 65000 },
  { id: "VC-1027", fund: "vice", customer: "Adam Nasser", product: "Signature cargo pants", items: 3, amount: 96000 },
  { id: "VB-0970", fund: "bahaa", customer: "Nour Ali", product: "Vice x Bahaa limited tee", items: 2, amount: 72000 },
];

export function splitTripCost(orders: DispatchOrder[], cost: number) {
  const totalItems = orders.reduce((sum, order) => sum + order.items, 0);
  if (!totalItems || !Number.isFinite(cost) || cost <= 0) return { vice: 0, bahaa: 0, totalItems };
  const viceItems = orders.filter((order) => order.fund === "vice").reduce((sum, order) => sum + order.items, 0);
  const vice = Math.round(cost * viceItems / totalItems);
  return { vice, bahaa: cost - vice, totalItems };
}