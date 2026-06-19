
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://azsazkmqacudmtppugvv.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImF6c2F6a21xYWN1ZG10cHB1Z3Z2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjY0ODg4NzMsImV4cCI6MjA4MjA2NDg3M30.Zv3JjOV0iN9bPzWjeWgTtlAsj0khURCZTHNfef_A57E';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function run() {
    console.log('--- Database Operations Start ---');

    // 1. Remove "Premium Welding Rod Set (5kg)"
    console.log('Removing "Premium Welding Rod Set (5kg)"...');
    const { error: delError1 } = await supabase
        .from('products')
        .delete()
        .eq('id', '6dab3969-ac24-4b8a-9bde-0e699ea6970f');

    if (delError1) console.error('Delete 1 Error:', delError1);
    else console.log('Successfully removed Premium Welding Rod Set.');

    // 2. Remove "Professional Welding Helmet Auto-Darkening" (search by name)
    console.log('Searching and removing "Professional Welding Helmet Auto-Darkening"...');
    const { error: delError2 } = await supabase
        .from('products')
        .delete()
        .eq('name', 'Professional Welding Helmet Auto-Darkening');

    if (delError2) console.error('Delete 2 Error:', delError2);
    else console.log('Requested Helmets removed if existed.');

    // 3. Insert "Welding Gloves Heavy Duty Leather"
    console.log('Inserting "Welding Gloves Heavy Duty Leather"...');
    const { error: insError } = await supabase
        .from('products')
        .insert([
            {
                name: 'Welding Gloves Heavy Duty Leather',
                description: 'Superior protection with high-grade cowhide leather, heat resistant and durable for heavy-duty welding.',
                price: 2899,
                category: 'welds',
                image_url: 'https://th.bing.com/th/id/OPAC.o%2by7h8kSjN7h1A474C474c?w=600&h=600&o=5&dpr=1.3&pid=21.1', // Taking from typical Bing result for this name
                created_at: new Date().toISOString()
            }
        ]);

    if (insError) console.error('Insert Error:', insError);
    else console.log('Successfully inserted Welding Gloves.');

    console.log('--- Database Operations End ---');
}

run();
