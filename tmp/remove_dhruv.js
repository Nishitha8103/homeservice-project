
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://azsazkmqacudmtppugvv.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImF6c2F6a21xYWN1ZG10cHB1Z3Z2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjY0ODg4NzMsImV4cCI6MjA4MjA2NDg3M30.Zv3JjOV0iN9bPzWjeWgTtlAsj0khURCZTHNfef_A57E';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function removeDhruv() {
    console.log('Searching for profiles matching "dhruv" or "dhruvl"...');
    
    // Find dhruv profiles by name or email
    const { data: profiles, error: pError } = await supabase
        .from('profiles')
        .select('*');

    if (pError) {
        console.error('Error fetching profiles:', pError);
        return;
    }

    const filtered = profiles.filter(p => {
        const name = (p.full_name || '').toLowerCase();
        const username = (p.username || '').toLowerCase();
        const email = (p.email || '').toLowerCase();
        return (name.includes('dhruv') || name.includes('dhruvl') || 
                username.includes('dhruv') || username.includes('dhruvl') ||
                email.includes('dhruv') || email.includes('dhruvl'));
    });

    console.log(`Found ${filtered.length} matching profiles.`);
    
    for (const profile of filtered) {
        if (profile.profession?.toLowerCase() === 'painter' || profile.profession?.toLowerCase() === 'painting') {
            console.log(`Deleting profile: ${profile.email || profile.full_name || profile.username || profile.id} in profession ${profile.profession}...`);
            
            // Delete from worker_profiles first
            const { error: wpError } = await supabase
                .from('worker_profiles')
                .delete()
                .eq('user_id', profile.id);
            
            if (wpError) {
                console.warn(`Error deleting worker profile for ${profile.id}:`, wpError.message);
            }

            // Delete from profiles
            const { error: dError } = await supabase
                .from('profiles')
                .delete()
                .eq('id', profile.id);

            if (dError) {
                console.error(`Error deleting profile ${profile.id}:`, dError);
            } else {
                console.log(`Successfully deleted profile: ${profile.email}`);
            }
        } else {
            console.log(`Profile matches "dhruv" but is NOT a painter (Profession: ${profile.profession}). Skipping.`);
        }
    }
}

removeDhruv();
