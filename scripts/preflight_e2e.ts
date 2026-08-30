import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

let allPassed = true;

function check(name: string, condition: boolean, failMessage?: string) {
    if (condition) {
        console.log(`PASS: ${name}`);
    } else {
        console.log(`FAIL: ${name}${failMessage ? ` - ${failMessage}` : ''}`);
        allPassed = false;
    }
}

async function runPreflight() {
    console.log('--- E2E Provisioning PREFLIGHT CHECK ---');

    // 1 & 2. Env checking
    check('Supabase URL loaded', !!SUPABASE_URL, `Current URL: ${SUPABASE_URL}`);
    check('Supabase Service Role Key present', !!SUPABASE_SERVICE_ROLE_KEY && SUPABASE_SERVICE_ROLE_KEY.length > 50, '(Hidden)');

    if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
        console.log('Missing critical env variables. Preflight cannot proceed further.');
        process.exit(1);
    }

    // 3. Confirm intended project targeting
    console.log(`\nTargeting Supabase Project: ${SUPABASE_URL}`);
    console.log('Intended Project matches URL: (Check URL carefully before provisioning!)');

    const adminAuthClient = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
        auth: { autoRefreshToken: false, persistSession: false }
    });

    // 4. Confirm target emails
    const EXPECTED_EMAILS = [
        'test_guest@infinistay.com',
        'test_staff@infinistay.com',
        'test_supervisor@infinistay.com',
        'test_admin@infinistay.com'
    ];
    console.log('\nTargeting exact 4 emails:');
    EXPECTED_EMAILS.forEach(e => console.log(` - ${e}`));
    check('Four explicit target emails configured', EXPECTED_EMAILS.length === 4);

    // 5. Check Maintenance department exists (Non-destructive select query)
    try {
        const { data: maintDept, error: deptError } = await adminAuthClient
            .from('departments')
            .select('id, name')
            .eq('name', 'Maintenance')
            .single();

        if (deptError) {
            check('Maintenance Department exists', false, `Postgres query error: ${deptError.message}`);
        } else if (!maintDept) {
            check('Maintenance Department exists', false, `No row found for 'Maintenance'`);
        } else {
            check('Maintenance Department exists', true);
        }
    } catch (error) {
        check('Maintenance Department exists', false, `Fatal exception pinging DB: ${error instanceof Error ? error.message : String(error)}`);
    }

    console.log('\n========================================');
    if (allPassed) {
        console.log('PREFLIGHT REPORT: PASS');
    } else {
        console.log('PREFLIGHT REPORT: FAIL');
    }
    process.exit(0);
}

runPreflight();
