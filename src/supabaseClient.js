
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://mguykovgpeigvqezdqsn.supabase.co";

const supabasePublishableKey = "sb_publishable_w9_HGa-8TjVqR7L9a1lR9Q_sp7nDeLw"
export const supabase = createClient(
  supabaseUrl,
  supabasePublishableKey
);
