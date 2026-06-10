import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://eooxfudyhhimmzxqdaur.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVvb3hmdWR5aGhpbW16eHFkYXVyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQxNTA1MzgsImV4cCI6MjA3OTcyNjUzOH0.FcTf1muKP_YbhtaDGhiNsP7n2w4YFA3pRTdmtE571yc';
const supabase = createClient(supabaseUrl, supabaseKey);

async function run() {
  const email = `testvendor_${Date.now()}@example.com`;
  console.log("Signing up as", email);
  const { data: authData, error } = await supabase.auth.signUp({
    email,
    password: 'Password123!',
    options: { data: { role: 'vendor', full_name: 'Test Vendor', phone: '771234567' } }
  });
  console.log("Sign up Error:", error?.message);
  
  if (authData.user) {
    console.log("Auth session after signup:", !!authData.session);
    console.log("Calling RPC...");
    const { error: rpcError } = await supabase.rpc('register_user_complete', {
             p_user_id: authData.user.id,
             p_full_name: 'Test Vendor',
             p_email: email,
             p_phone: '771234567',
             p_role: 'vendor',
             p_shop_name: 'Test Shop',
             p_category: 'Electronique',
             p_region: 'Dakar'
    });
    console.log("RPC Error:", rpcError);
  }
}
run();
