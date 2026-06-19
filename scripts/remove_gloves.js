
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://azsazkmqacudmtppugvv.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImF6c2F6a21xYWN1ZG10cHB1Z3Z2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjY0ODg4NzMsImV4cCI6MjA4MjA2NDg3M30.Zv3JjOV0iN9bPzWjeWgTtlAsj0khURCZTHNfef_A57E';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function run() {
    console.log('Searching and removing "Welding Gloves Heavy Duty Leather"...');
    const { error } = await supabase
        .from('products')
        .delete()
        .eq('name', 'Welding Gloves Heavy Duty Leather');

    if (error) {
        console.error('Delete Error:', error);
    } else {
        console.log('Successfully removed Welding Gloves from Supabase.');
    }
}

run();
