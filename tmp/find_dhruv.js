
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://azsazkmqacudmtppugvv.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImF6c2F6a21xYWN1ZG10cHB1Z3Z2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjY0ODg4NzMsImV4cCI6MjA4MjA2NDg3M30.Zv3JjOV0iN9bPzWjeWgTtlAsj0khURCZTHNfef_A57E';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function findPotentialDhruv() {
    console.log('Finding profiles containing "dhruv" or "dhruvl":');
    
    const { data: profiles, error } = await supabase
        .from('profiles')
        .select('id, full_name, email, profession');

    if (error) {
        console.error('Error fetching profiles:', error);
        return;
    }

    const matching = profiles.filter(p => {
        const str = `${p.full_name || ''} ${p.email || ''} ${p.username || ''}`.toLowerCase();
        return str.includes('dhruv');
    });

    console.log(`Found ${matching.length} potential matches.`);
    matching.forEach(p => {
        console.log(`- ID: ${p.id} | Email: ${p.email} | Profession: ${p.profession} | Name: ${p.full_name}`);
    });
}

findPotentialDhruv();
