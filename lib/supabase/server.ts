// lib/supabase/server.ts
// Server-side Supabase helper (for use in Server Components / SSR / Route Handlers)
import { createClient } from "@supabase/supabase-js";

export function createServer() {
	return createClient(
		process.env.NEXT_PUBLIC_SUPABASE_URL!,
		process.env.SUPABASE_SERVICE_ROLE_KEY!
	);
}