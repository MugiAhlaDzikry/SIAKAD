import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

let _supabase = null;

export function getSupabase() {
  if (_supabase) return _supabase;
  
  if (!supabaseUrl || !supabaseAnonKey) {
    // Return a dummy client that will fail gracefully in the UI
    // This happens during build time (prerendering)
    console.warn('Supabase environment variables not set. Returning placeholder client.');
    _supabase = createClient('https://placeholder.supabase.co', 'placeholder-key');
    return _supabase;
  }

  _supabase = createClient(supabaseUrl, supabaseAnonKey);
  return _supabase;
}

// For backward compatibility - lazy getter
export const supabase = new Proxy({}, {
  get(_, prop) {
    return getSupabase()[prop];
  }
});
