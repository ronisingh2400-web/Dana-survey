# DANA — Har Ghar DANA

A mobile-first, bilingual (Hindi/English) interview and market-research app for Bihar. It is a research tool, not a store. The frontend is static HTML/CSS/JavaScript; Supabase provides PostgreSQL persistence, authentication and server-side atomic response/quota enforcement. Excel and Word files are generated from the authorised dashboard's actual database rows in the browser. No third-party analytics or AI service is used.

## What is included

- Consumer interview with seven grouped questions and separate retailer interview with five questions.
- Anonymous respondent IDs, consent, category/age collection, keyboard fallback and optional browser speech recognition/text-to-speech.
- Supabase migration with RLS, atomic response limit, category/age quota checks, admin-only response access, corrections audit, settings audit and reopen/limit controls.
- Admin dashboard with quotas, category/age filters, respondent type, product, purchase frequency, trial/repeat responses and date filters.
- Four-sheet `.xlsx` and filtered `.docx` export; transparent exploratory product scoring based only on saved answers.
- Hindi and English labels/questions. A Bhojpuri interface is not currently included, and Bhojpuri speech recognition is not advertised: browser support has not been verified.

## Deploy (no custom domain required)

### 1. Create the database and administrator

1. Create a Supabase project at [supabase.com](https://supabase.com/). Choose a region appropriate for your respondents. Free-plan availability, pausing, quotas and backup options can change; check the current plan and data-retention terms before collecting research.
2. In **SQL Editor**, run the complete migration at `supabase/migrations/202612250001_initial.sql`.
3. In **Authentication → Users**, create an administrator account with an email/password. Turn off public sign-ups in **Authentication → Providers / Settings** if available. This app does not offer public account creation.
4. Copy that account's UUID and run this SQL while signed in as the project owner:

   ```sql
   insert into public.admin_users (user_id)
   values ('PASTE-THE-AUTH-USER-UUID-HERE');
   ```

5. In **Project Settings → API**, copy the Project URL and the **anon/public** key. Never use the `service_role` key in a browser, GitHub repository, or static-host settings.
6. Put those two public values into `config.js` as `supabaseUrl` and `supabaseAnonKey`. The database's RLS is the security boundary; the anon key is expected to be visible to browsers.

The migration initializes a 35-response limit; category targets of 10 MBA students, 5 other college students, 5 faculty members, 10 general consumers and 5 retailers; and consumer age targets of 8, 8, 7 and 7. Consumer age quotas are enforced by default. An administrator can turn age enforcement off, close/reopen the survey, or change the overall cap in the dashboard. Raising the overall cap does not automatically raise category targets; edit the project category quota configuration through a separately reviewed database migration if a study needs different category allocations.

When a project is complete, an administrator can start a named new project from the dashboard. It gets fresh quota counts and an independent cap; prior projects and responses are retained and can be selected for review/export. All project changes are audit logged. Do not delete old response records to start another study.

### 2. Test locally

Serve the folder over HTTP (ES modules and browser microphone APIs do not work reliably from `file://`):

```sh
python3 -m http.server 8000
```

Open `http://localhost:8000`, finish one consumer and one retailer interview, then sign in at **Research dashboard**. Confirm rows and quota counts in Supabase before real collection. Do not insert fabricated/test rows into the research project. If you need test submissions, use a separate Supabase project and clearly keep its credentials separate.

### 3. Publish the frontend

1. Create an empty GitHub repository, then from this folder initialize Git and push the source (including the `supabase/migrations/` directory):

   ```sh
   git init -b main
   git add .gitignore index.html styles.css config.js app.js zip.js README.md supabase/
   git commit -m "Build DANA market research app"
   git remote add origin https://github.com/YOUR-ACCOUNT/YOUR-REPOSITORY.git
   git push -u origin main
   ```
2. In Netlify, choose **Add new site → Import an existing project**, connect the GitHub repository, and set the publish directory to `.`. No build command is required. Netlify provides a free `*.netlify.app` URL without buying a domain.
3. Ensure `config.js` in the deployed source contains only the Supabase URL and anon/public key. Redeploy after changes.
4. In Supabase **Authentication → URL Configuration**, set the site URL and allowed redirect URL to the deployed Netlify URL. The app uses password-token authentication and does not use an OAuth redirect.
5. Open the HTTPS URL on Android Chrome. The dashboard should require administrator authentication; consumer and retailer surveys should be available only while the database reports open capacity.

Netlify's and Supabase's free-plan limits, commercial terms and regional availability can change. Confirm current usage and pricing with each provider. This static app has no server-side AI or private API key. Product scoring is a transparent, non-AI heuristic; it is not proof of Bihar-wide demand or profitability.

Because a public frontend repository makes `config.js` visible, commit only the Supabase URL and anon/public key there. The project's security depends on the included, applied RLS policies and RPC authorization; never put a service-role key or database password in this file.

## Data, privacy and operations

- A response is counted only after a complete survey is accepted by PostgreSQL. The `submit_research_response` RPC takes a transaction-scoped advisory lock and checks the global cap and quotas before inserting, preventing concurrent over-allocation.
- An open administrator dashboard reloads the selected project's responses and quota status every 30 seconds; re-enter the dashboard or refresh the browser for an immediate refresh.
- Retrying the same submission UUID is idempotent. Since the survey does not collect personal identifiers, it cannot reliably detect the same person completing a fresh interview from another device/session.
- Raw responses are denied to anonymous clients. Only a user explicitly added to `public.admin_users` can read or correct them. Corrected answer JSON is recorded in `response_audit`; setting changes are recorded in `settings_audit`.
- The interviewer must obtain consent before the survey. Speech recognition is initiated only after tapping the microphone and the browser may ask for microphone permission. Audio is not recorded or stored by this app; a browser speech service may process it according to that browser's own policy. Recognition availability/language depends on the browser. Hindi/English may be available on supported browsers; Bhojpuri recognition has not been verified. Typing remains available.
- Export workbook/report buttons are on the authenticated dashboard and use the current filters. Missing cells are left blank in Excel; exports contain actual saved responses only. The Word document labels its small-sample findings as exploratory.
- Download an `.xlsx` as an additional readable export/backup. For a database-level backup, use Supabase's available dashboard backup/export features or `pg_dump` from a trusted machine using a database connection string kept out of source control. Check whether your plan includes automated backups/PITR. Keep encrypted backups access-controlled; periodically test restoration into a separate project. Exports are not a replacement for a database backup.
- Do not share dashboard credentials or database connection strings. If an administrator leaves, remove their row from `admin_users` and disable the Auth account. Review provider retention, access and backup policies before collecting participant data.

## Android interview and export checks

1. Load the published HTTPS site in Android Chrome; choose Hindi or English.
2. Try both surveys and confirm retailer questions are not shown in the consumer interview.
3. Check microphone permission by tapping a microphone next to an answer; review/edit the transcript before explicitly submitting. If speech is unsupported or declined, type responses.
4. Submit a response and refresh the authenticated dashboard to confirm persistence. Check counts against Supabase.
5. In the admin dashboard, test category, consumer age, product, date, purchase, trial and repeat filters. The matching count and all visual summaries update together.
6. Download both files, open the `.xlsx` in Excel/LibreOffice and the `.docx` in Word/LibreOffice, and confirm the filtered sample count matches the dashboard.
7. In a separate test project, verify category and age quotas, the overall limit, concurrent submissions and administrator settings before using the research project.

## Browser and research limitations

- Voice recognition and speech synthesis are optional browser APIs; Android Chrome support and language packs vary. No audio files are retained by DANA. Bhojpuri recognition has not been tested.
- There is no paid AI integration. The dashboard uses counts and an explicitly weighted 0–100 exploratory score. It shows the number of supporting responses and recommends further validation; it does not claim representativeness, guaranteed demand or profitability.
- This project has not been connected to a Supabase instance or deployed by its author. Configure and test the providers before claiming the service is live or collecting real responses. The owner must review privacy notices, survey consent, local research requirements, provider data residency and current free-tier terms.
