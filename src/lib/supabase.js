import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://tiqtrbesjsyqdxoekphs.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRpcXRyYmVzanN5cWR4b2VrcGhzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzg2OTk0NTMsImV4cCI6MjA5NDI3NTQ1M30.6iARY-S2dyEoFQwnPbky9yksaU2SW2s2yggRR-gh5WM'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
