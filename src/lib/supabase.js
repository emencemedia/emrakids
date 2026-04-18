import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// Client-side singleton
let clientInstance = null;

export function getSupabase() {
  if (!clientInstance) {
    clientInstance = createClient(supabaseUrl, supabaseKey);
  }
  return clientInstance;
}

// Server-side (API routes) — fresh instance each time
export function getSupabaseServer() {
  return createClient(supabaseUrl, supabaseKey);
}
