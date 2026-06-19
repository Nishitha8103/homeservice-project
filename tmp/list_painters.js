
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://azsazkmqacudmtppugvv.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImF6c2F6a21xYWN1ZG10cHB1Z3Z2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjY0ODg4NzMsImV4cCI6MjA4MjA2NDg3M30.Zv3JjOV0iN9bPzWjeWgTtlAsj0khURCZTHNfef_A57E';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function listPainterProfiles() {
    console.log('Fetching all painter profiles...');
    
    // Find dhruv profiles
    const { data: profiles, error: pError } = await supabase
        .from('profiles')
        .select('*')
        .or('profession.ilike.painter,profession.ilike.painting');

    if (pError) {
        console.error('Error fetching profiles:', pError);
        return;
    }

    console.log(`Found ${profiles.length} profiles in painter category.`);
    
    for (const profile of profiles) {
        console.log(`- ${profile.full_name || profile.username || profile.email} (ID: ${profile.id}, Profession: ${profile.profession})`);
    }
}

listPainterProfiles();
