import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://azsazkmqacudmtppugvv.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImF6c2F6a21xYWN1ZG10cHB1Z3Z2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjY0ODg4NzMsImV4cCI6MjA4MjA2NDg3M30.Zv3JjOV0iN9bPzWjeWgTtlAsj0khURCZTHNfef_A57E';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function testInsert() {
  const productData = {
    name: "Test " + Date.now(),
    price: 100,
    category: "welds",
    image_url: "https://example.com/test.png"
  };

  const { data, error } = await supabase.from('products').insert([productData]);
  if (error) {
    console.error('Insert Error:', error.message, error.details);
  } else {
    console.log('Insert Success:', data);
  }
}

testInsert();
