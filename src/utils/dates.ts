import { format, parseISO, startOfWeek } from "date-fns";

export const toISODate = (d: Date) => format(d, "yyyy-MM-dd");
export const todayISO = () => toISODate(new Date());
export const isoOfTimestamp = (ts: string | null | undefined) => (ts ? toISODate(new Date(ts)) : null);
export const weekStartISO = (d: Date) => toISODate(startOfWeek(d, { weekStartsOn: 1 }));
export const prettyDate = (iso: string | null | undefined) => (iso ? format(parseISO(iso), "MMM d") : "");

export function greeting(d = new Date()) {
  const h = d.getHours();
  if (h < 5) return "Good night";
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}
