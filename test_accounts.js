const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://vwtdotgvahootwakzmsk.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ3dGRvdGd2YWhvb3R3YWt6bXNrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODc4Mzk5ODEsImV4cCI6MjEwMzQxNTk4MX0.fUK-NLwXOj303UwPIuRJqRoJXMzJuibgCSkZ3broPng';
const supabase = createClient(supabaseUrl, supabaseKey);

async function testAccounts() {
    const accounts = [
        { email: 'sjfghjk@gmail.com', password: 'asdfghjkl' },
        { email: 'sjfghjk:@gmail.com', password: 'asdfghjkl' },
        { email: 'focusmonk1038@gmail.com', password: 'loverfootball1038' }
    ];

    for (const acc of accounts) {
        console.log(`Trying ${acc.email}...`);
        const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
            email: acc.email,
            password: acc.password,
        });
        if (authError) {
            console.log(`  Failed: ${authError.message}`);
        } else {
            console.log(`  Success! User ID: ${authData.user.id}`);
            const { data: profile } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', authData.user.id)
                .single();
            console.log(`  Role: ${profile?.role}`);
        }

        // sign out to clear session state for next test
        await supabase.auth.signOut();
    }
}

testAccounts();
