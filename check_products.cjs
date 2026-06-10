const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(process.env.VITE_SUPABASE_URL, process.env.VITE_SUPABASE_ANON_KEY);

async function run() {
  const { data, error } = await supabase
    .from('products')
    .select('id, name, is_sponsored, sale_end, sale_start')
    .eq('is_sponsored', true);
  console.log("Sponsored products:", data);
}
run();
