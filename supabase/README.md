# Shamsak backend (Supabase)

Database schema, security rules and tests for the Shamsak app.

| File | What it does |
|---|---|
| `migrations/20261028120000_core_schema.sql` | Tables: profiles, merchants, rep assignments, products, product images, audit log |
| `migrations/20261028120100_roles_and_rls.sql` | Roles, guard triggers, Row Level Security, public catalog function |
| `migrations/20261028120200_api_grants.sql` | Table privileges for signed-in users (new projects grant none by default); anon gets none |
| `migrations/20261028140000_admin_user_management.sql` | `admin_list_users()` and `admin_set_role()` (admins only; the merchant role cannot be set by hand) |
| `functions/create-rep/index.ts` | Edge Function: an admin creates a confirmed rep account (server-side secret key) |
| `tests/rls_checks.sql` | 32 security checks; runs in a transaction and keeps no data |

Migrations only **add** objects. Never run `supabase db reset` against the real project.

## Keys

- The app uses only `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, in `.env.local` (ignored by Git; see `.env.example`).
- The **secret / service_role key** and the **database password** never go in the app or this repository.

## Applying the migrations (SQL Editor)

1. Supabase dashboard → **SQL Editor** → New query.
2. Paste `20261028120000_core_schema.sql`, **Run**.
3. New query: paste `20261028120100_roles_and_rls.sql`, **Run**.
4. New query: paste `20261028120200_api_grants.sql`, **Run**.
5. New query: paste `20261028140000_admin_user_management.sql`, **Run**.
6. New query: paste `tests/rls_checks.sql`, **Run** (choose **Run without RLS** if asked: that warning is about the test's temporary results table). The expected result is an **error** that reads
   `ALL 32 RLS CHECKS PASSED (rolled back on purpose)`. Any message starting with `FAIL:` means a rule is broken.

## Edge Function `create-rep`

Deployed from the dashboard (Edge Functions → Via Editor) with the code in `functions/create-rep/index.ts`.
It reads the secret key from the server environment, checks that the caller is a signed-in admin, creates the
account already confirmed and sets the rep role. To redeploy, paste the file again and deploy.

## Making yourself the first admin (once)

1. Sign up in the app with your email (after the sign-in screens are added).
2. In the SQL Editor run, with your own email:

   ```sql
   update public.profiles
   set role = 'admin'
   where id = (select id from auth.users where email = 'YOUR_EMAIL_HERE');
   ```

Nobody can raise their own role from the app; only admins change roles, and the last admin cannot be demoted.

## Rules in short

- New accounts are customers. Sign-up metadata cannot set a role.
- Merchants register themselves (owned by them) or through a rep (unowned until an admin links the owner). Both start **pending**.
- Only admins approve, reject or suspend merchants and approve or reject products.
- Reps see and edit only merchants assigned to them, and those merchants' products. Losing the rep role removes that access.
- Editing an approved product sends it back to **pending**.
- `get_public_products()` is the only public read: approved, non-demo products of approved, non-demo merchants.
- Demo data stays in the app bundle (`src/data/demo`); demo rows are never public even if added to the database.

## Status of project `rhppxeqyywpkrzqpllqn`

Applied on 2026-10-28: all four migrations and the `create-rep` Edge Function. `rls_checks.sql` on the live
project returned `ALL 32 RLS CHECKS PASSED (rolled back on purpose)`, and no test rows remained afterwards.
First admin: alblb1999@gmail.com.

## Before launch (to do)

- **Custom SMTP.** The built-in Supabase email sender is for testing only and sends very few emails per hour.
  Set up an SMTP provider (Authentication → Emails → SMTP Settings) before real users sign up.
- **Confirmation email.** With custom SMTP, the "Confirm sign up" template can be edited: switch it to Arabic
  and a 6-digit code (`{{ .Token }}`) entered in the app, instead of a link.
- **Site URL.** Today the confirmation link confirms the account, then redirects to the default Site URL
  (`http://localhost:3000`), which shows an error page. The code-based email above removes that step.
