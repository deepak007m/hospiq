import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
    'https://vwtdotgvahootwakzmsk.supabase.co',
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ3dGRvdGd2YWhvb3R3YWt6bXNrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODc4Mzk5ODEsImV4cCI6MjEwMzQxNTk4MX0.fUK-NLwXOj303UwPIuRJqRoJXMzJuibgCSkZ3broPng'
);

async function test() {
    console.log("Fetching profiles using service role bypass...");
    // Using anon key actually... wait, if I use explicit service role I can bypass RLS, but I don't have it.

    // Actually, I can just use auth.signInWithPassword to get a real JWT, but I don't know the passwords for Pawan.
    // Instead, I'll just check if the Node client can reach the DB.
    const { data, error } = await supabase.from('profiles').select('*').limit(1);
    console.log("Anon RLS response:", { data, error });
}

test();
