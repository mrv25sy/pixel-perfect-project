import type { SupabaseClient } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import type { Insert, Row, TableName, Update } from "@/types";

// Untyped handle for generic helpers; typed results are restored via Row<T>.
const sb = supabase as unknown as SupabaseClient;

const ORDER: Partial<Record<TableName, { col: string; asc: boolean }>> = {
  areas: { col: "position", asc: true },
  goal_milestones: { col: "position", asc: true },
  daily_focus: { col: "position", asc: true },
  habit_entries: { col: "date", asc: true },
};

export async function listRows<T extends TableName>(table: T): Promise<Row<T>[]> {
  const o = ORDER[table] ?? { col: "created_at", asc: true };
  let q = sb.from(table).select("*").order(o.col, { ascending: o.asc });
  if (table === "habit_entries") {
    const since = new Date();
    since.setDate(since.getDate() - 400);
    q = q.gte("date", since.toISOString().slice(0, 10));
  }
  const { data, error } = await q;
  if (error) throw error;
  return (data ?? []) as Row<T>[];
}

export async function insertRow<T extends TableName>(table: T, values: Insert<T>): Promise<Row<T>> {
  const { data, error } = await sb.from(table).insert(values as object).select().single();
  if (error) throw error;
  return data as Row<T>;
}

export async function insertRows<T extends TableName>(table: T, values: Insert<T>[]): Promise<Row<T>[]> {
  if (!values.length) return [];
  const { data, error } = await sb.from(table).insert(values as object[]).select();
  if (error) throw error;
  return (data ?? []) as Row<T>[];
}

export async function updateRow<T extends TableName>(table: T, id: string, values: Update<T>): Promise<Row<T>> {
  const { data, error } = await sb.from(table).update(values as object).eq("id", id).select().single();
  if (error) throw error;
  return data as Row<T>;
}

export async function deleteRow(table: TableName, id: string) {
  const { error } = await sb.from(table).delete().eq("id", id);
  if (error) throw error;
}

export async function upsertHabitEntry(habit_id: string, date: string, value: number) {
  const { data, error } = await sb
    .from("habit_entries")
    .upsert({ habit_id, date, value }, { onConflict: "habit_id,date" })
    .select()
    .single();
  if (error) throw error;
  return data as Row<"habit_entries">;
}

export async function getOrCreateSettings(): Promise<Row<"settings">> {
  const { data, error } = await sb.from("settings").select("*").maybeSingle();
  if (error) throw error;
  if (data) return data as Row<"settings">;
  const { data: created, error: e2 } = await sb.from("settings").insert({}).select().single();
  if (e2) throw e2;
  return created as Row<"settings">;
}

export async function deleteSampleData() {
  const order: TableName[] = [
    "habit_entries",
    "daily_focus",
    "tasks",
    "goal_milestones",
    "habits",
    "projects",
    "goals",
    "areas",
  ];
  for (const t of order) {
    const { error } = await sb.from(t).delete().eq("is_sample", true);
    if (error) throw error;
  }
}
