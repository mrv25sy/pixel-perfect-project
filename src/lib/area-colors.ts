// Literal class strings so Tailwind keeps them.
export const AREA_CLASSES: Record<string, { dot: string; text: string; soft: string; bar: string }> = {
  blue: { dot: "bg-area-blue", text: "text-area-blue", soft: "bg-area-blue/12", bar: "bg-area-blue" },
  purple: { dot: "bg-area-purple", text: "text-area-purple", soft: "bg-area-purple/12", bar: "bg-area-purple" },
  pink: { dot: "bg-area-pink", text: "text-area-pink", soft: "bg-area-pink/12", bar: "bg-area-pink" },
  green: { dot: "bg-area-green", text: "text-area-green", soft: "bg-area-green/12", bar: "bg-area-green" },
  amber: { dot: "bg-area-amber", text: "text-area-amber", soft: "bg-area-amber/12", bar: "bg-area-amber" },
  orange: { dot: "bg-area-orange", text: "text-area-orange", soft: "bg-area-orange/12", bar: "bg-area-orange" },
  cyan: { dot: "bg-area-cyan", text: "text-area-cyan", soft: "bg-area-cyan/12", bar: "bg-area-cyan" },
  teal: { dot: "bg-area-teal", text: "text-area-teal", soft: "bg-area-teal/12", bar: "bg-area-teal" },
  slate: { dot: "bg-area-slate", text: "text-area-slate", soft: "bg-area-slate/12", bar: "bg-area-slate" },
};

const FALLBACK = { dot: "bg-area-slate", text: "text-area-slate", soft: "bg-area-slate/12", bar: "bg-area-slate" };
export const areaClass = (color?: string | null) => AREA_CLASSES[color ?? "slate"] ?? FALLBACK;
