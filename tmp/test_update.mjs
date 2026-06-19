import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://azsazkmqacudmtppugvv.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImF6c2F6a21xYWN1ZG10cHB1Z3Z2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjY0ODg4NzMsImV4cCI6MjA4MjA2NDg3M30.Zv3JjOV0iN9bPzWjeWgTtlAsj0khURCZTHNfef_A57E';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function testUpdate() {
  const { data: products } = await supabase.from('products').select('id').limit(1);
  if (!products || products.length === 0) return;

  const id = products[0].id;
  const updateData = {
    image_url: "https://example.com/updated_" + Date.now() + ".png"
  };

  const { error } = await supabase.from('products').update(updateData).eq('id', id);
  if (error) {
    console.error('Update Error:', error.message);
  } else {
    console.log('Update Success for ID:', id);
    const { data: verified } = await supabase.from('products').select('image_url').eq('id', id).single();
    console.log('Verified Image URL:', verified.image_url);
  }
}

testUpdate();
