# «مدربونا، وطلابهم الآن» — live trainers section · PREVIEW REPORT

**Status:** preview only (2026-11-30). Branch `preview/trainers-live-section` in **fluentia-site** and **fluentia-lms**. The feature is not merged. The live `/`, nav and sitemap are unchanged, and site `main` is untouched.

**One exception, on LMS `main`:** commit `5d9d8275` adds **only the migration file**. No app code changed.
- The migration was already applied to production.
- Without its file on `main`, the LMS migration-drift gate would have refused every other session's push.
- Recording it is the DB-only path the standing rules allow.

> ⚠️ The one thing already live is the **database part**: an additive migration in production Supabase. Two trainers are set `is_public = true` so the preview has real data. Hide them in one line: `update public.trainer_public_profiles set is_public = false;` (see §7).

---

## 1. Preview links

| What | URL |
|---|---|
| Section alone | https://preview-trainers-live-sectio.fluentia-site.pages.dev/preview/trainers |
| Section in place, inside a copy of `/preview` | https://preview-trainers-live-sectio.fluentia-site.pages.dev/preview/home-with-trainers |
| Admin editor, old admin | https://preview-trainers-live-sectio.fluentia-lms.pages.dev/admin/public-trainers |
| Admin editor, new admin | https://preview-trainers-live-sectio.fluentia-lms.pages.dev/staff/public-trainers |
| Same builds, by deployment id | `https://4a0ece20.fluentia-site.pages.dev` · `https://fd602d9f.fluentia-lms.pages.dev` |

- Cloudflare cuts branch aliases to 28 characters, so the alias reads `preview-trainers-live-sectio`, without the final "n".
- Both builds show **deploy: success** in the Cloudflare API.
- **`*.pages.dev` times out from Saudi networks.** These links need a VPN, or a network outside KSA. If you can't open them, use the screenshots below; they were taken from the same code against the live database:
  - `docs/previews/trainers-380.png`: the section alone at 380 px
  - `docs/previews/trainers-1440.png`: the section alone at 1440 px
  - `docs/previews/home-with-trainers-1440.png`: the seam between «قصص» and the new section on `/preview`

## 2. What changed, exactly

### fluentia-site (`preview/trainers-live-section`)

| File | Change | Purpose |
|---|---|---|
| `src/components/trainers/TrainersLive.jsx` | added | The reusable section:<br>• skeleton while loading<br>• hides itself on error<br>• trainer cards and the live roster<br>• real totals strip<br>• one-time reveal and count-up |
| `src/components/trainers/rosterData.js` | added | • The RPC call, with a 60 s cache in memory and sessionStorage<br>• Arabic number agreement (students, years, seats)<br>• the «محدّث الآن» stamp from the real fetch time |
| `src/components/trainers/trainers-live.css` | added | • Flat styles: paper, ink, navy and cyan, 2 px rules, no gradient, glow or blur<br>• Kufam 800 display<br>• 380-first layout<br>• respects `prefers-reduced-motion` |
| `src/pages/trainers-preview/TrainersPreview.jsx` | added | `/preview/trainers`: a minimal frame around the section, `noindex` |
| `src/pages/cinema-preview/CinemaPreview.jsx` | modified | New optional `withTrainers` prop:<br>• lazily inserts the section after «قصص»<br>• uses `noindex` meta<br>• with the default `false`, `/preview` renders exactly as before |
| `src/App.jsx` | modified | Two routes: `/preview/trainers` and `/preview/home-with-trainers`. `HOMEPAGE_VERSION` and `/` are untouched. |
| `src/pages/landing-preview/routes.js` | modified | Adds both URLs to `HOME_PREVIEW_ROUTES`, which gives them a 200 rewrite to the app shell (the build's route classifier requires this) |
| `docs/previews/*` | added | This report and the three screenshots |

`/preview/*` already sends `X-Robots-Tag: noindex, nofollow` (`public/_headers`). Neither URL is in the nav, the sitemap or `llms.txt`. TikTok ViewContent is already skipped on `/preview*`.

### fluentia-lms (`preview/trainers-live-section`)

| File | Change | Purpose |
|---|---|---|
| `supabase/migrations/20261130133253_trainers_public_roster_preview.sql` | added, **applied to prod** | The schema, the functions and the consent trigger (see the DB table below) |
| `src/features/publicRoster/PublicTrainersAdmin.jsx` | added | «الملف العام للمدرب» (one component for both admins):<br>• all public fields<br>• the `is_public` switch<br>• a per-student switch «يظهر اسمه/اسمها مخفيًا في صفحة المدربين»<br>• shows what the site displays for each student<br>• lists which fields are still empty |
| `src/features/publicRoster/api.js` | added | Admin RPC calls. Every write reads back the returned row and raises an error if the database doesn't hold the new value. |
| `src/features/publicRoster/publicRoster.css` | added | Flat admin styles that borrow the host theme tokens (old or new admin) |
| `src/App.jsx` + `src/config/adminNavigation.js` + `src/config/navIcons.js` | modified | **Old admin:** route `/admin/public-trainers` and a rail entry «الملف العام للمدرب» (group «التواصل», now 7/7, Globe icon) |
| `src/staff/routes.jsx`, `nav.js`, `icons.js`, `lib/staffPaths.js`, `lib/pageIndex.js` | modified | **New admin:** route `/staff/public-trainers`, module, admin menu, `['admin']` allow-list, `/admin → /staff` mapping, search index |
| `src/pages/public/enroll/EnrollPage.jsx` | modified | Optional checkbox on the review step, **unchecked by default**: «أوافق على ظهور اسمي بشكل مخفي (مثل: م**د / م***ل) مع مستواي في صفحة مدربي طلاقة». The example name and the hint («بدونه تظهر/تظهرين باسم «طالب/طالبة»…») follow the gender the form already knows. |
| `supabase/functions/enrollment/index.ts` | modified | Whitelists `public_roster` (only a literal `true`) in the saved answers. **Not deployed** (preview). |

Gates passed on push: `lint:ci` (0 errors), `check-imports`, `nav-coverage`, the migration-drift gate, and predeploy with plpgsql_check (5 functions clean).

### Database (production Supabase `nmjexpuycmqcxuxljier`), migration `20261130133253_trainers_public_roster_preview`

| Object | Kind | Notes |
|---|---|---|
| `public.trainer_public_profiles` | **new table** | Columns:<br>• `trainer_id` (PK → profiles, cascade)<br>• `public_full_name`<br>• `nationality` (default `'سعودي'`)<br>• `years_experience` (NULL, 0–60)<br>• `public_bio` (≤ 600)<br>• `specialties text[]`<br>• `photo_url` (https only)<br>• `is_public` (default **false**)<br>• `seats_per_month` (NULL, 0–200)<br>• `updated_at`, `updated_by`<br>RLS: admin only (`is_admin()`); anon has no grant at all. |
| `public.students.show_in_public_roster` | **new column** | `boolean not null default false`. No existing column was changed. |
| `get_public_trainer_roster()` | function, `SECURITY DEFINER STABLE`, `search_path = public, pg_temp`, **granted to anon** | The only public surface. Returns:<br>• `generated_at`<br>• `totals {active_students, classes_this_month, hours_delivered}`<br>• `trainers[]`, each with the public fields, `active_students_count`, `remaining_seats`, and `students[] {display_name, level, level_name, package_label, gender}` |
| `public_roster_admin_list()` · `public_roster_admin_save_trainer(jsonb)` · `public_roster_admin_set_consent(uuid, boolean)` | functions, `is_admin()` guard | Authenticated only. Every write returns the stored row and writes `audit_log`. |
| `_mask_name_part(text)` · `_mask_public_name(text)` · `_public_package_label(text)` | helpers | Masking and labels, done inside Postgres |
| `_public_roster_rows()` | definer helper | Execute revoked from public, anon and authenticated |
| `_enrollment_public_roster_consent()` + trigger `trg_enrollments_public_roster_consent` | trigger on `enrollments` (AFTER UPDATE OF `student_id`) | When an enrollment becomes a student and its answers hold `public_roster = true`, sets `show_in_public_roster = true`. It only ever switches **on**. |
| **Data** | 2 rows in `trainer_public_profiles` | نواف and مشعل:<br>• `public_full_name` copied from their profiles<br>• `is_public = true`, so the preview has real data<br>• every other field NULL |

**PII check, anon key, live (done):**
- `get_public_trainer_roster` returns only these keys: trainer name, nationality and public fields; per student `display_name`, `level`, `level_name`, `package_label` and `gender`. No ids, emails, phones or full student names.
- As anon, `public_roster_admin_list`, `_public_roster_rows` and `public_roster_admin_set_consent` all return `42501 permission denied`.
- Reading the `trainer_public_profiles` table as anon also returns `42501`.

**Masked samples** (computed by the SQL function; masked output only):
- «مشاعل» → «م***ل»
- «عبد الله محمد آل قهيدان» → «ع*****ه آل ق****ن»
- a real current student → «ن***ة ا******ي»

## 3. What Ali must fill before it looks complete

Open **«الملف العام للمدرب»** in either admin: `/admin/public-trainers` or `/staff/public-trainers`.

| Trainer | Years | Bio | Photo | Seats / month | Specialties | Active students | Consented |
|---|---|---|---|---|---|---|---|
| نواف سعيد الشهراني | empty | empty | empty (monogram «ن» shows) | empty (no seats line) | empty | 5 | **0** |
| مشعل خالد ربيّع | empty | empty | empty (monogram «م» shows) | empty | empty | 2 | **0** |

- **Consent is 0 for everyone right now.** Every row shows as «طالب» or «طالبة» with level and package, and no name. A masked name appears only after the student opts in: through the new enrollment checkbox (new students, once the edge function is deployed), or when you switch it on in the admin after the student agrees.
- **Photo:** paste an `https://` image URL, ideally square and at least 224 px.
- **Seats:** when set, the card shows «باقي مقعدين هذا الشهر», computed as capacity minus active students. With nothing set, the line is hidden.

## 4. Decisions made, and why

- **Placement on the homepage: right after «قصص» (Proof), before «هل طلاقة لك؟» (Fit).**
  - Stories are *past* proof; this section is *present-tense* proof: real people studying right now.
  - Putting it just before Fit and Packages answers "who will actually teach me?" at the moment the visitor starts to decide.
  - It is a paper section between two dark ones, so it reads as a live document.
  - It carries its own «الآن، على منصة طلاقة» kicker with a live dot instead of a number, so the page's 01–12 kicker sequence isn't renumbered.
- **Masking:** first name + family name only; middle names are dropped. The rule says every part, but showing fewer parts is strictly less identifying. Each shown part keeps its first and last letter with one `*` per hidden letter; 1–2 letter parts become first letter + `*`.
  - Tashkeel and tatweel are stripped before counting.
  - «عبد»/«أبو» are glued to the next word («عبد الله» counts as one name).
  - «آل» before the family name is kept as written («آل ق****ن»).
- **Who is "active":** `students.status = 'active'`, `deleted_at is null`, and not a test account. Inactive or left trainers and test trainers are excluded.
- **Linking:** each student is counted under their **assigned trainer**. The group's trainer is used only when no one is assigned, so nobody is counted twice.
- **Totals:** computed from the `class_truth` view (the platform's single source for "did the class happen"), with test trainers excluded.
  - *Active students* is platform-wide, so it shows **8** while the cards list **7**. The 8th student belongs to a coach who isn't on the public list.
  - *Classes this month* counts completed classes in the current calendar month.
  - *Hours* only counts what the platform recorded since class logging began. That's an under-count, never an over-count, and the label says «سجّلتها المنصة».
  - Any total that comes back 0 or missing is hidden.
- **«يبدأ دفعة جديدة هذا الشهر» is never shown.** No field proves it. A trainer with 0 students shows the seats line if capacity is set; otherwise the card shows only the trainer, with no roster column and no filler.
- **Package label:** group packages read «مجموعة · أساس/طلاقة/تميّز»; private ones read «فردي» or «فردي مكثّف»; IELTS reads «آيلتس». The `recordings` package shows no label.
- **Unknown gender** shows as «طالب».
- **Caching and failure:** the 60 s cache is in memory and sessionStorage, so one RPC call per visitor per minute.
  - supabase-js loads only when the section mounts, so `/preview` itself ships nothing new.
  - Loading shows a skeleton. An error, or zero public trainers, removes the whole section silently.
  - «محدّث الآن» is the real fetch time and ages to «محدّث قبل دقيقتين».
- **Long rosters:** 8 rows are shown, then «و5 طلاب غيرهم». The count stays real.
- **Motion:**
  - Cards and rows reveal once on scroll, staggered at 70 ms.
  - Numbers count up once.
  - The live dot breathes in opacity only (no glow or ring).
  - All of it is off under `prefers-reduced-motion`, and without JavaScript everything is simply visible.

## 5. Risks and things to watch

- **Small-number identifiability.** With 5 and 2 students, an anonymous row like «طالبة · B2 · فردي مكثّف» under a named trainer could still be recognised by someone who knows the class (a colleague, a family member).
  - Masked names make that stronger: «ن***ة» plus a family-name shape plus a level.
  - Mitigations already in place: consent before any name, first + family name only, and no dates, cities or ages.
  - Before going live, consider:
    - (a) dropping the package label for private students, or
    - (b) showing rosters only once a trainer has ≥ 5 students.
- **The anon RPC is live in production now.** It returns two trainer names plus anonymous rows. That's harmless, but it is public data from today. To hide everything, set both rows `is_public = false` (one line, see §7).
- **Consent flow is half-wired until adoption.** The checkbox is in the LMS preview build, and the DB trigger is live, but production's `enrollment` edge function still drops the `public_roster` answer. No new opt-ins arrive until it's deployed on adopt. That's the safe direction: nothing is ever switched on by mistake.
- **Revoking consent:** the admin switch turns it off immediately. Within ≤ 60 s every visitor's cache refreshes and the name is gone. There is no self-serve "remove me" for students yet.
- **Zero students, or zero public trainers:** the card shows the trainer only, or the section disappears entirely. It never shows filler.
- **Duplication on the homepage:** «قصص» already ends with a big stats row (minutes, questions, words). The trainers totals strip right after it is a second number row. On adopt, consider dropping the strip and keeping only the per-trainer counts.
- **pages.dev is blocked in KSA**, so for anyone reviewing from Saudi networks the preview URLs need a VPN.

## 6. How to adopt (written, **not executed**)

1. **Fill the profiles** (§3) in `/admin/public-trainers`, and get consent from any student you want named.
2. **LMS:**
   ```bash
   git fetch origin
   git worktree add <scratch>/lms-adopt -b adopt/trainers-section origin/main
   cd <scratch>/lms-adopt
   git merge --no-ff origin/preview/trainers-live-section   # migration is already applied; drift gate will match
   git push origin adopt/trainers-section:main              # merge = deploy (Cloudflare Pages)
   ```
   - Then deploy the edge function, **reading its live `verify_jwt` first and keeping it**:
     `supabase functions deploy enrollment` (with `--no-verify-jwt` only if live has it off).
   - Before deploying, assert that no `origin/main` line is missing from the local file.
   - Verify in the real admin (both `/admin/public-trainers` and `/staff/public-trainers`), and complete one enrollment with the box ticked.
3. **Site:**
   - Merge `origin/preview/trainers-live-section` into a branch cut from `origin/main`.
   - Add the section to the real homepage. Today `/` renders `NextLanding` (`HOMEPAGE_VERSION = "dawn"`), so:
     - import `TrainersLive` from `src/components/trainers/TrainersLive.jsx`;
     - render `<Suspense fallback={null}><TrainersLive /></Suspense>` in `NextLanding` after its stories/proof block;
     - or, if `/preview` becomes the homepage, render `<CinemaPreview seoPath="/" withTrainers />` and drop the `noindex` branch for `/`.
   - Optionally update the admin's `SITE_PREVIEW_URL` in `src/features/publicRoster/api.js` to `https://fluentia.academy/#trainers`.
   - Push to `main`. Verify production serves the new chunk **content** (not just HTTP 200), and that `#root` renders the section with real rows.
4. Optional: remove the two preview routes and their `HOME_PREVIEW_ROUTES` entries once adopted.

## 7. How to discard

**Hide immediately** (keeps everything, shows nothing; the section removes itself when no trainer is public):
```sql
update public.trainer_public_profiles set is_public = false returning trainer_id, is_public;
```

**Code:** do nothing. The branches were never merged. To delete them:
```bash
git push origin --delete preview/trainers-live-section   # in fluentia-site and in fluentia-lms
```

**Database: remove everything the migration added.** These are additive objects only; nothing else depends on them.
```sql
begin;
drop trigger if exists trg_enrollments_public_roster_consent on public.enrollments;
drop function if exists public._enrollment_public_roster_consent();
drop function if exists public.get_public_trainer_roster();
drop function if exists public.public_roster_admin_list();
drop function if exists public.public_roster_admin_save_trainer(jsonb);
drop function if exists public.public_roster_admin_set_consent(uuid, boolean);
drop function if exists public._public_roster_rows();
drop function if exists public._public_package_label(text);
drop function if exists public._mask_public_name(text);
drop function if exists public._mask_name_part(text);
drop table if exists public.trainer_public_profiles;
alter table public.students drop column if exists show_in_public_roster;
commit;
```
- Ship that as a new migration file, e.g. `<ts>_drop_trainers_public_roster_preview.sql`, through the normal pre-push gates.
- The original `20261130133253_…` file is already on LMS `main` (`5d9d8275`). Leave it there: history stays truthful, and the drift gate stays green.
