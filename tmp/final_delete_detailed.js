
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://azsazkmqacudmtppugvv.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImF6c2F6a21xYWN1ZG10cHB1Z3Z2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjY0ODg4NzMsImV4cCI6MjA4MjA2NDg3M30.Zv3JjOV0iN9bPzWjeWgTtlAsj0khURCZTHNfef_A57E';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function deleteUsers() {
    const list = ['b077497a-b50f-4e96-a330-30d23e9e0a1f']; // dhruvl@gmail.com
    
    for(const id of list) {
        console.log(`Checking user ${id} existence...`);
        const { data: profile } = await supabase.from('profiles').select('*').eq('id', id).single();
        if (!profile) {
            console.log(`User ${id} does not exist.`);
            continue;
        }
        
        console.log(`Deleting user ${id} (Email: ${profile.email})...`);
        const { data, error, count } = await supabase.from('profiles').delete().eq('id', id).select();
        
        if (error) {
            console.error(`Error deleting user ${id}:`, error.message);
        } else if (data && data.length > 0) {
            console.log(`Successfully deleted user ${id}. Deleted data:`, data);
        } else {
            console.log(`User ${id} wasn't deleted. Check RLS policies.`);
        }
    }
}

deleteUsers();
