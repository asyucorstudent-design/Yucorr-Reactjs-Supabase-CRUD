import { createClient } from '@supabase/supabase-js'


const supabaseUrl = 'https://ckkhqsktpfolvjawwcwl.supabase.co'
const supabaseKey = ' eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNra2hxc2t0cGZvbHZqYXd3Y3dsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjA1NTQzNjgsImV4cCI6MjA3NjEzMDM2OH0.gUlpJgpYuqLqVwjDQtJWj6GKSgMShdzcj7HAyIUM0Do'


export const supabase = createClient(supabaseUrl, supabaseKey)
