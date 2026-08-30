import { createClient, User } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../.env.local') });

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const TEST_PASSWORD = 'TempE2ETestPass1!@';

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
    console.error('FAIL: Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local');
    process.exit(1);
}

const adminAuthClient = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
    auth: { autoRefreshToken: false, persistSession: false }
});

const TEST_ACCOUNTS = {
    guest: 'test_guest@infinistay.com',
    staff: 'test_staff@infinistay.com',
    supervisor: 'test_supervisor@infinistay.com',
    admin: 'test_admin@infinistay.com',
};

async function provisionTestAccounts() {
    try {
        const { data: maintDept, error: deptError } = await adminAuthClient
            .from('departments')
            .select('id, name')
            .eq('name', 'Maintenance')
            .single();

        if (deptError || !maintDept) {
            throw new Error(`FAIL: Maintenance department exactly as named not found. Stopping provisioning. (${deptError?.message || 'Null'})`);
        }

        const testDefinitions = [
            { email: TEST_ACCOUNTS.guest, role: 'guest', full_name: 'Test Guest', deptId: null },
            { email: TEST_ACCOUNTS.staff, role: 'staff', full_name: 'Test Staff', deptId: maintDept.id },
            { email: TEST_ACCOUNTS.supervisor, role: 'supervisor', full_name: 'Test Supervisor', deptId: maintDept.id },
            { email: TEST_ACCOUNTS.admin, role: 'admin', full_name: 'Test Admin', deptId: null },
        ];

        console.log('--- E2E Test Provisioning Initializing ---\n');

        let allUsers: User[] = [];
        let page = 1;
        let hasMore = true;
        while (hasMore) {
            const { data: pageData, error: listError } = await adminAuthClient.auth.admin.listUsers({ page, perPage: 100 });
            if (listError) throw new Error(`FAIL querying listUsers: ${listError.message}`);
            if (!pageData.users || pageData.users.length === 0) {
                hasMore = false;
            } else {
                allUsers = allUsers.concat(pageData.users);
                page++;
            }
        }

        // Map strictly by exact lowercase email match
        const authMap = new Map<string, User>();
        for (const u of allUsers) {
            if (u.email) {
                authMap.set(u.email.toLowerCase(), u);
            }
        }

        // DRY RUN SUMMARY
        console.log('--- Dry Run Assessment ---');
        for (const def of testDefinitions) {
            if (authMap.has(def.email.toLowerCase())) console.log(`[EXISTING] ${def.email}`);
            else console.log(`[NEW]      ${def.email}`);
        }
        console.log('--------------------------\n');

        for (const def of testDefinitions) {
            const existingUser = authMap.get(def.email.toLowerCase());
            let userId = existingUser?.id;

            if (!userId) {
                const { data: authData, error: authError } = await adminAuthClient.auth.admin.createUser({
                    email: def.email,
                    password: TEST_PASSWORD,
                    email_confirm: true,
                    user_metadata: { full_name: def.full_name }
                });

                if (authError || !authData.user) {
                    throw new Error(`FAIL generating Auth user ${def.email}: ${authError?.message}`);
                }

                userId = authData.user.id;

                // Wait for profile trigger to potentially fire
                await new Promise(resolve => setTimeout(resolve, 800));
            } else {
                // Paranoid assertion: Validate existing user identity extremely strictly before ANY modification
                if (existingUser.email?.toLowerCase() !== def.email.toLowerCase()) {
                    throw new Error(`FAIL Ambiguous target identity mismatch. Stopped for ${def.email}`);
                }

                const { error: updateAuthError } = await adminAuthClient.auth.admin.updateUserById(userId, {
                    password: TEST_PASSWORD
                });
                if (updateAuthError) {
                    throw new Error(`FAIL resetting Auth user password for ${def.email}: ${updateAuthError.message}`);
                }
            }

            // Check if profile exists distinguishing PGRST116 (No Rows) from real errors
            const { data: profileCheck, error: pCheckErr } = await adminAuthClient
                .from('profiles')
                .select('id')
                .eq('id', userId)
                .single();

            if (pCheckErr) {
                if (pCheckErr.code === 'PGRST116') {
                    // Explicitly confirming 'No Rows Returned'. Safe to insert.
                    const { error: pInsertErr } = await adminAuthClient.from('profiles').insert({
                        id: userId,
                        email: def.email,
                        full_name: def.full_name,
                        role: 'guest'
                    });
                    if (pInsertErr) {
                        throw new Error(`FAIL Profile explicit creation failed for ${def.email}: ${pInsertErr.message}`);
                    }
                } else {
                    // Some other query/permission error occurred. Throw immediately.
                    throw new Error(`FAIL evaluating profile for ${def.email}: Code ${pCheckErr.code} - ${pCheckErr.message}`);
                }
            }

            // Profile exists natively here. Safely execute strictly constrained update.
            const { error: updateProfileError } = await adminAuthClient
                .from('profiles')
                .update({
                    role: def.role,
                    full_name: def.full_name,
                    department_id: def.deptId,
                })
                .eq('id', userId)
                .eq('email', def.email);

            if (updateProfileError) {
                throw new Error(`FAIL updating profile roles for ${def.email}: ${updateProfileError.message}`);
            }

            if (def.role === 'staff') {
                const { error: availError } = await adminAuthClient
                    .from('staff_availability')
                    .upsert({
                        staff_id: userId,
                        status: 'AVAILABLE'
                    }, { onConflict: 'staff_id' });

                if (availError) {
                    throw new Error(`FAIL provisioning availability for staff: ${availError.message}`);
                }
            }
        }

        // Post-Provisioning Sanity Verification & Paranoia Audit
        const { data: finalProfiles, error: finalProfError } = await adminAuthClient
            .from('profiles')
            .select(`
         id, email, role, department_id, 
         staff_availability(status)
      `)
            .in('email', Object.values(TEST_ACCOUNTS));

        if (finalProfError || !finalProfiles) throw new Error("FAIL validation sanity query execution");

        // Re-pull auth users precisely for final UUID mapping assertion
        let finalAuthUsers: User[] = [];
        let p = 1; let m = true;
        while (m) {
            const { data: pg, error: err } = await adminAuthClient.auth.admin.listUsers({ page: p, perPage: 100 });
            if (err) throw new Error("FAIL final auth fetch");
            if (!pg.users || pg.users.length === 0) m = false;
            else { finalAuthUsers = finalAuthUsers.concat(pg.users); p++; }
        }

        const authMapFinal = new Map<string, User>();
        for (const u of finalAuthUsers) {
            if (u.email) authMapFinal.set(u.email.toLowerCase(), u);
        }

        const validated = new Map(finalProfiles.map(profile => [profile.email.toLowerCase(), profile]));

        const expectValid = (email: string, expectedRole: string, expectsMaint: boolean, expectsAvail: boolean) => {
            const lower = email.toLowerCase();
            const profile = validated.get(lower);
            const authUser = authMapFinal.get(lower);

            if (!profile || !authUser) return false;

            // UUID Cross-Reference Assertions
            if (profile.id !== authUser.id) {
                console.error(`FAIL UUID mismatch for ${email}. Profile ID ${profile.id} !== Auth ID ${authUser.id}`);
                return false;
            }

            if (profile.role !== expectedRole) return false;
            if (expectsMaint && profile.department_id !== maintDept.id) return false;

            const avails = (profile.staff_availability as unknown as any[]) || [];
            if (expectsAvail && avails[0]?.status !== 'AVAILABLE') return false;

            return true;
        };

        const guestPass = expectValid(TEST_ACCOUNTS.guest, 'guest', false, false);
        const staffPass = expectValid(TEST_ACCOUNTS.staff, 'staff', true, true);
        const superPass = expectValid(TEST_ACCOUNTS.supervisor, 'supervisor', true, false);
        const adminPass = expectValid(TEST_ACCOUNTS.admin, 'admin', false, false);

        console.log(guestPass ? '✓ Guest provisioned' : '✗ Guest provisioning FAILED');
        console.log(staffPass ? '✓ Staff provisioned → Maintenance' : '✗ Staff provisioning FAILED');
        console.log(superPass ? '✓ Supervisor provisioned → Maintenance' : '✗ Supervisor provisioning FAILED');
        console.log(adminPass ? '✓ Admin provisioned' : '✗ Admin provisioning FAILED');
        if (staffPass) console.log('✓ Staff availability → AVAILABLE');

        console.log('\n========================================');
        if (guestPass && staffPass && superPass && adminPass) {
            console.log('PASS: All End-To-End Test Accounts Verified securely.');
        } else {
            console.log('FAIL: Test Accounts contain mismatches after provisioning.');
            process.exit(1);
        }
        console.log('========================================');

    } catch (error) {
        console.error(error instanceof Error ? error.message : String(error));
        process.exit(1);
    }
}

provisionTestAccounts();
