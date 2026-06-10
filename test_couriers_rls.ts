import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY || '';
const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function testRLS() {
  const { data: { user } } = await supabase.auth.signInWithPassword({
    email: 'barryalphayaya84@gmail.com',
    password: 'password123'
  });

  const { data: shops } = await supabase.from('shops').select('*').limit(1);
  const shopId = shops?.[0]?.id;

  if (shopId) {
    const { data: couriers, error } = await supabase.from('couriers').select('*').eq('shop_id', shopId).limit(1);
    console.log("Couriers before edit:", couriers?.length);

    if (couriers && couriers.length > 0) {
      const courier = couriers[0];
      const { error: updErr, data: updData } = await supabase.from('couriers').update({ vehicle_plate: 'TST-123' }).eq('id', courier.id).select();
      console.log("Update Error:", updErr);
      console.log("Update Data:", updData);
    }
  }
}
testRLS();
