# Chemistry Department & SCSN UNILAG

The official digital home for the Chemistry Department, University of Lagos, and the Students' Chemical Society of Nigeria (SCSN), UNILAG chapter. This project is being built in phases as a responsive React/Vite website backed by Supabase PostgreSQL, Auth and Storage.

**Permanent acknowledgement:** BUILT AND POWERED BY THE SYNERGISTS... 26/27 EXECUTIVE SESSION.

## Current foundation

- React 19, TypeScript, Vite and React Router with lazy-loaded public pages.
- Supabase client isolated in `src/lib` and configured through Vite environment variables.
- Public routes for department information, lecturers, **non-teaching staff**, executives, course representatives, courses, materials, events, announcements and gallery.
- Admin sign-in and protected content editors for lecturers, non-teaching staff, executives, announcements, events and gallery entries.
- Initial relational schema, role/permission model, RLS and Storage policies in `supabase/migrations/`.
- Departmental data is not fabricated. The official handbook and supplied SCSN logo are needed before real content is entered.

## Local development

### Create a local administrator

With Docker and `npx supabase start` running, execute:

```powershell
powershell -ExecutionPolicy Bypass -File scripts/setup-local-admin.ps1
```

The script prompts for the department admin email and a temporary password. The password is hidden and is not written to `.env.local` or Git. It creates the local Supabase Auth account and assigns the `super_admin` role. Sign in at `/admin/login` after the script completes.

To reset an existing local administrator password, run:

```powershell
powershell -ExecutionPolicy Bypass -File scripts/reset-local-admin.ps1
```

The reset script prompts twice for the new password and never displays or stores it.

1. Install Node.js LTS and npm.
2. Install project dependencies with `npm install`.
3. Copy `.env.example` to `.env.local` and set `VITE_SUPABASE_URL` plus `VITE_SUPABASE_ANON_KEY` from the Supabase project's API settings. These are the public client values; never use the service-role key in the browser.
4. Start the development server with `npm run dev`.
5. Run `npm run typecheck` and `npm run build` before submitting changes.

The site remains viewable without Supabase credentials; database-backed sections explain that content is not configured rather than showing mock departmental records.

## Supabase setup

1. Create a Supabase project and keep its database and storage independent of the frontend host.
2. Link the CLI to the intended Supabase project, then apply **all** checked-in migrations with `npx supabase db push`. For production, first confirm the linked project reference in the CLI output and review the migration plan. The migrations create the schema and RLS policies; they do not populate departmental content.
3. Add an administrator through the Supabase Auth dashboard or a controlled invite process; public registration is intentionally not implemented.
4. After the Auth user exists, use the SQL editor while signed in as the project owner to provision the profile role. Replace the placeholders with that user's Auth UUID:

   ```sql
   insert into public.profiles (id, display_name)
   values ('AUTH-USER-UUID', 'Administrator')
   on conflict (id) do nothing;

   insert into public.profile_admin_roles (profile_id, role_id)
   select 'AUTH-USER-UUID', id
   from public.admin_roles
   where role_key = 'super_admin';
   ```

   Use `executive_admin` or `content_editor` for narrower access. Assignments are managed by trusted administrators only; never grant roles from the public client.

5. Set the Supabase Auth site URL and allowed redirect URLs for local development and the deployed domain.
6. Configure a separate non-production Supabase project for testing RLS and Storage rules. Verify anonymous reads, draft privacy and each role before launch.

### Data and media safeguards

- Public readers can select published content only. Admin access checks are enforced by PostgreSQL RLS and `has_permission`, not merely by hidden UI.
- Administrator accounts are not seeded and there is no public sign-up route.
- `public-media` and `academic-materials` Storage buckets have file size and MIME type limits. Public media is delivered only when referenced by published content; academic files require a published resource or appropriate editor permission.
- Public media object paths must begin with the matching category prefix: `lecturers/`, `non-teaching-staff/`, `executives/`, `course-reps/`, `events/` or `gallery/`. Upload permissions are scoped to that folder prefix.
- Course representative contact data is stored separately and is public only when explicitly authorised.
- Uploaded files belong in Supabase Storage, never in the Git repository.
- Store only the project URL and publishable/anon key in frontend environment variables. Protect the service-role key as a backend-only secret.

### Production data and frontend configuration

- `.env.local` is for this developer workspace. Here it points to local Supabase at `127.0.0.1`; records visible during local development are not automatically present in the hosted project.
- Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in the frontend host's build environment to the intended production project's URL and publishable/anon key. Rebuild/redeploy the frontend after changing either value. Never set a service-role key in a `VITE_` variable.
- The department import script (`scripts/import-local-department-data.ps1`) deliberately refuses non-local Supabase and reads a handbook PDF from a developer-specific Downloads path. It imports handbook-derived records, does not upload the PDF, and does not import the separately managed executive roster. It is not a production importer. Review the extracted records before moving them to production.
- The public site queries published records only. PostgreSQL RLS controls anonymous reads, and course representative contact details are stored separately and exposed only when explicitly authorised. Keep these policies in place when applying migrations or importing data.
- Before launch, verify that the production project has all migrations applied, inspect the published rows and Storage objects in that project, and test the deployed site against that same project. An empty production table is expected until approved records are transferred there.

## Deployment

1. Push the repository to GitHub and import it into Vercel.
2. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in Vercel's environment settings for the intended deployment environments.
3. Build command: `npm run build`. Output directory: `dist`.
4. `vercel.json` routes client-side paths back to the Vite entry point.
5. Set Supabase Auth redirect URLs to the deployed origin, then test `/admin/login`, public RLS access and media access.

Free tiers have quotas, retention rules and terms that may change; monitor Supabase and Vercel usage. No paid API or service is required by this initial application foundation.

## Content architecture

The schema models programmes and levels, lecturers, non-teaching staff, executive sessions and members, courses, course representatives, materials, events/media, announcements, gallery entries and department pages. Role permissions are stored separately and assigned to Auth profiles. Related entity detail and field constraints are documented in the SQL migration.

## Delivery phases

1. Foundation, visual system, routes, database schema and security baseline (current).
2. Verified department information and public directory/resource filtering.
3. Admin CRUD, validation, previews, publishing and Storage upload workflows.
4. Events archive, gallery, session history and richer search.
5. Accessibility, performance, RLS/Storage tests and production deployment review.

## Supplied assets and verified data

When available, add the official SCSN logo without redrawing or distortion, and provide the department handbook. Use the handbook to populate confirmed history, programmes, vision/mission, facilities, staff names and academic details. Official contact details, executive/session data and representative contact permissions must also be confirmed before publication.
