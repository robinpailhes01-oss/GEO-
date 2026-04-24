"use client";

import { createBrowserClient } from "@supabase/ssr";

// Client Supabase pour le navigateur (Realtime + requêtes côté client)
// Utilise les variables publiques NEXT_PUBLIC_* — safe à exposer
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );
}

// Instance singleton réutilisable dans toute l'app
export const supabase = createClient();
