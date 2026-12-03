import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let client: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  const url = import.meta.env["VITE_SUPABASE_URL"]?.trim();
  const anonKey = import.meta.env["VITE_SUPABASE_ANON_KEY"]?.trim();

  if (!url || !anonKey) return null;
  if (!client) client = createClient(url, anonKey);
  return client;
}

export function missingSupabaseVariables(): string[] {
  const missing: string[] = [];
  if (!import.meta.env["VITE_SUPABASE_URL"]?.trim()) missing.push("VITE_SUPABASE_URL");
  if (!import.meta.env["VITE_SUPABASE_ANON_KEY"]?.trim()) missing.push("VITE_SUPABASE_ANON_KEY");
  return missing;
}
