
import { createClient } from '@supabase/supabase-js';
import fs from 'fs';

const supabaseUrl = 'https://azsazkmqacudmtppugvv.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImF6c2F6a21xYWN1ZG10cHB1Z3Z2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjY0ODg4NzMsImV4cCI6MjA4MjA2NDg3M30.Zv3JjOV0iN9bPzWjeWgTtlAsj0khURCZTHNfef_A57E';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function run() {
    console.log('Fetching ALL profiles...');
    const { data: profiles, error } = await supabase.from('profiles').select('*');
    if (error) {
        console.error('Error:', error);
        return;
    }

    const formattedProfiles = profiles.map(p => ({
        id: p.id,
        email: p.email,
        full_name: p.full_name,
        username: p.username,
        role: p.role,
        status: p.status
    }));

    fs.writeFileSync('all_profiles.json', JSON.stringify(formattedProfiles, null, 2));
    console.log(`Saved ${profiles.length} profiles to all_profiles.json`);
}

run();
