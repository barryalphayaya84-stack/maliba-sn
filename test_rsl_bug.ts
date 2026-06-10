import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://eooxfudyhhimmzxqdaur.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVvb3hmdWR5aGhpbW16eHFkYXVyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQxNTA1MzgsImV4cCI6MjA3OTcyNjUzOH0.FcTf1muKP_YbhtaDGhiNsP7n2w4YFA3pRTdmtE571yc';
const supabase = createClient(supabaseUrl, supabaseKey);

async function run() {
  const email = `barryalphayaya84+${Date.now()}@gmail.com`;
  const { data: authData } = await supabase.auth.signUp({
    email, password: 'Password123!', options: { data: { role: 'vendor' } }
  });
  const userId = authData.user!.id;
  
  const { error: insertError } = await supabase.from('favorites').insert([{
      user_id: userId,
      product_id: 'd9b2d63d-a233-4123-8bc3-3bdf8a1bc123'
  }]);
  
  console.log("Insert Error Favorites:", insertError);
}
run();
