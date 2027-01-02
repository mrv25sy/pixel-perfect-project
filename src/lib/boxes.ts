export const boxIcons = ["package", "layers", "gem", "shopping", "wallet", "star"] as const;
export type BoxIcon = typeof boxIcons[number];
export type FundBox = {
  id: string;
  name: string;
  subtitle: string;
  balance: number;
  growth: string;
  percentage: string;
  orders: number;
  active: boolean;
  icon: BoxIcon;
  color: string;
};

export const initialBoxes: FundBox[] = [
  { id: "vice", name: "Vice Box", subtitle: "Main Box", balance: 0, growth: "0", percentage: "0", orders: 0, active: true, icon: "package", color: "#6B9FFF" },
  { id: "bahaa", name: "Vice x Bahaa Box", subtitle: "Secondary Box", balance: 0, growth: "0", percentage: "0", orders: 0, active: true, icon: "layers", color: "#B78AFF" },
];

export function addBox(boxes: FundBox[], id: string, name: string): FundBox[] {
  const cleanName = name.trim();
  if (!cleanName || cleanName.length > 60 || boxes.some((box) => box.id === id)) return boxes;
  return [...boxes, { id, name: cleanName, subtitle: "Custom Box", balance: 0, growth: "0", percentage: "0", orders: 0, active: true, icon: "package", color: "#B78AFF" }];
}

export function removeBox(boxes: FundBox[], id: string): FundBox[] {
  return boxes.filter((box) => box.id !== id);
}

export function updateBox(boxes: FundBox[], id: string, changes: Partial<Pick<FundBox, "icon" | "active" | "color">>): FundBox[] {
  if (changes.color !== undefined && !/^#[0-9a-f]{6}$/i.test(changes.color)) return boxes;
  return boxes.map((box) => box.id === id ? { ...box, ...changes } : box);
}