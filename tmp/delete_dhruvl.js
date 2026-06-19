
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://azsazkmqacudmtppugvv.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImF6c2F6a21xYWN1ZG10cHB1Z3Z2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjY0ODg4NzMsImV4cCI6MjA4MjA2NDg3M30.Zv3JjOV0iN9bPzWjeWgTtlAsj0khURCZTHNfef_A57E';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function deleteDhruvl() {
    console.log('Explicitly searching for dhruvl@gmail.com...');
    
    // Find dhruv profiles by email
    const { data: profiles, error: pError } = await supabase
        .from('profiles')
        .select('*')
        .eq('email', 'dhruvl@gmail.com');

    if (pError) {
        console.error('Error fetching profile:', pError);
        return;
    }

    if (profiles.length === 0) {
        console.log('dhruvl@gmail.com not found.');
        return;
    }

    const profile = profiles[0];
    console.log(`Found profile: ${profile.email} (${profile.id}). Profession: ${profile.profession}`);
    
    console.log(`Deleting workers profile for ${profile.id}...`);
    const { error: wpError } = await supabase
        .from('worker_profiles')
        .delete()
        .eq('user_id', profile.id);
    
    if (wpError) {
        console.warn(`Error deleting worker profile:`, wpError.message);
    }

    console.log(`Deleting profile ${profile.id}...`);
    const { error: dError } = await supabase
        .from('profiles')
        .delete()
        .eq('id', profile.id);

    if (dError) {
        console.error(`Error deleting profile:`, dError);
    } else {
        console.log(`Successfully deleted dhruvl@gmail.com`);
    }
}

deleteDhruvl();
