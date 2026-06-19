
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://azsazkmqacudmtppugvv.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImF6c2F6a21xYWN1ZG10cHB1Z3Z2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjY0ODg4NzMsImV4cCI6MjA4MjA2NDg3M30.Zv3JjOV0iN9bPzWjeWgTtlAsj0khURCZTHNfef_A57E';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function findAdmin() {
    console.log('Searching for admin user...');
    const { data: profiles, error } = await supabase.from('profiles').select('*').eq('role', 'admin');
    if (error) {
        console.error('Error fetching admins:', error);
        return;
    }
    console.log(`Found ${profiles.length} admins.`);
    profiles.forEach(p => console.log(`Admin email: ${p.email}`));
}
findAdmin();
