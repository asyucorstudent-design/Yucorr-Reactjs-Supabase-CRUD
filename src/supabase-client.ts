import { createClient } from "@supabase/supabase-js";

export const supabase = createClient( "https://cslukehkuwamfaqgambb.supabase.co",
     "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNzbHVrZWhrdXdhbWZhcWdhbWJiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjA1Mzk1OTQsImV4cCI6MjA3NjExNTU5NH0.cOCDNhp9yBYh2QUbs5sxhvPq7BBDUqtW_3_V68ojXGI"
);