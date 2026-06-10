import { createClient } from '@supabase/supabase-js';

const supabase = createClient('https://eooxfudyhhimmzxqdaur.supabase.co', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVvb3hmdWR5aGhpbW16eHFkYXVyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQxNTA1MzgsImV4cCI6MjA3OTcyNjUzOH0.FcTf1muKP_YbhtaDGhiNsP7n2w4YFA3pRTdmtE571yc');

async function run() {
  const { data, error } = await supabase.from('withdrawal_requests').select('*').limit(1);
  if (data && data.length > 0) {
    console.log("Keys:", Object.keys(data[0]));
    console.log("Sample:", data[0]);
  } else {
    console.log("No records found, or error:", error);
  }
}

run();
