import { createBrowserClient } from "@supabase/ssr";

// Cria o cliente Supabase para o lado do cliente (Browser)
export function createClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://placeholder-url.supabase.co";
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "placeholder-anon-key";
  
  return createBrowserClient(supabaseUrl, supabaseAnonKey);
}
