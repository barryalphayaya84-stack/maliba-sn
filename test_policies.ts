import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://eooxfudyhhimmzxqdaur.supabase.co';
// Admin key for checking definitions
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVvb3hmdWR5aGhpbW16eHFkYXVyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQxNTA1MzgsImV4cCI6MjA3OTcyNjUzOH0.FcTf1muKP_YbhtaDGhiNsP7n2w4YFA3pRTdmtE571yc';
const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function run() {
  const res = await fetch(`${supabaseUrl}/rest/v1/withdrawal_requests?select=*`, {
    headers: {
        'apikey': supabaseAnonKey,
        'Authorization': `Bearer ${supabaseAnonKey}`
    }
  });
  console.log(await res.json());
}
run();
