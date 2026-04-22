export const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
export const SUPABASE_PUBLISHABLE_KEY = import.meta.env
  .VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined;

export const hasSupabaseConfig = Boolean(
  SUPABASE_URL &&
  SUPABASE_PUBLISHABLE_KEY &&
  !SUPABASE_URL.includes("YOUR_PROJECT_ID")
);

export function getSupabaseHeaders() {
  return {
    apikey: SUPABASE_PUBLISHABLE_KEY ?? "",
    Authorization: `Bearer ${SUPABASE_PUBLISHABLE_KEY ?? ""}`,
    "Content-Type": "application/json",
  };
}
