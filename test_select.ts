import { createClient } from '@supabase/supabase-js';
const supabase = createClient('https://eooxfudyhhimmzxqdaur.supabase.co', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVvb3hmdWR5aGhpbW16eHFkYXVyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQxNTA1MzgsImV4cCI6MjA3OTcyNjUzOH0.FcTf1muKP_YbhtaDGhiNsP7n2w4YFA3pRTdmtE571yc');

async function run() {
  const { error } = await supabase.from('withdrawal_requests').select('shop_id').limit(1);
  console.log("Error:", error);
}
run();
