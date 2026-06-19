
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://azsazkmqacudmtppugvv.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImF6c2F6a21xYWN1ZG10cHB1Z3Z2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjY0ODg4NzMsImV4cCI6MjA4MjA2NDg3M30.Zv3JjOV0iN9bPzWjeWgTtlAsj0khURCZTHNfef_A57E';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function run() {
    console.log('--- STARTING INSERTION ---');
    const gloves = {
        name: 'Welding Gloves Heavy Duty Leather',
        description: 'Superior protection with high-grade cowhide leather, heat resistant and durable for heavy-duty welding.',
        price: 2899,
        category: 'welds',
        image_url: 'https://th.bing.com/th/id/OPAC.o%2by7h8kSjN7h1A474C474c?w=600&h=600&o=5&dpr=1.3&pid=21.1',
        created_at: new Date().toISOString()
    };

    const { data, error } = await supabase.from('products').insert([gloves]).select();

    if (error) {
        console.error('INSERT_ERROR:', JSON.stringify(error));
    } else {
        console.log('INSERT_SUCCESS:' + JSON.stringify(data));
    }
}

run();
