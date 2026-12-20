import { supabase } from "./supabase";

export type ContentRow = Record<string, unknown> & {
  id: string;
  title?: string;
  name?: string;
  summary?: string;
  description?: string;
  created_at?: string;
  published_at?: string;
  starts_at?: string;
  category?: string;
};

export async function listPublished(
  table: string,
  limit = 6,
): Promise<ContentRow[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from(table)
    .select("*")
    .eq("status", "published")
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw error;
  return (data ?? []) as ContentRow[];
}
