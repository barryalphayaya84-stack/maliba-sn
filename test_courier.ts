import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function check() {
  const { data: { user } } = await supabase.auth.signInWithPassword({
    email: 'barryalphayaya84@gmail.com',
    password: 'password123'
  });
  console.log('User:', user?.id);

  const { data: shops } = await supabase.from('shops').select('*').limit(1);
  console.log('Shops:', shops?.[0]?.id);
  
  if (shops?.[0]) {
    const { data: couriers, error } = await supabase.from('couriers').select('*').eq('shop_id', shops[0].id).limit(1);
    console.log('Courier:', couriers?.[0]?.id);
    console.log('Error:', error);

    if (couriers?.[0]) {
      const { error: updErr } = await supabase.from('couriers').update({ vehicle_plate: 'TEST-123' }).eq('id', couriers[0].id);
      console.log('Update Error:', updErr);
    }
  }
}
check();
