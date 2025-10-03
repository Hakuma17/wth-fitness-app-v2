// lib/supabase/client.ts
// Client-side Supabase helper (for use in Client Components)
import { createBrowserClient } from "@supabase/auth-helpers-nextjs";

export const createClient = () =>
	createBrowserClient(
		process.env.NEXT_PUBLIC_SUPABASE_URL!,
		process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
	);
