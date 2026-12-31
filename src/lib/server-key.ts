/**
 * The server's Supabase key, for code that never reaches a browser.
 *
 * SUPABASE_SECRET_KEY is the new kind (sb_secret_...). While we move off the
 * old service_role key, SUPABASE_SERVICE_ROLE_KEY still works when the new one
 * is not set, so removing SUPABASE_SECRET_KEY and redeploying is the undo.
 * Drop the fallback once the old keys are turned off in Supabase.
 */
export function serverKey(): string | undefined {
  return (
    process.env.SUPABASE_SECRET_KEY?.trim() ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    undefined
  );
}
