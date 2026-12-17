# Tiwi — anonymous letters for IIIT Allahabad

White, minimal, credible. Anonymous to the receiver, accountable to the system.

## Rules built in
- Sign-in only for 2026 batch students on the official list: the email must be a 2026 roll-number email (`iit`/`iec`/`iib`/`bde`/`bdi`/`bdb2026<roll>@iiita.ac.in`) **and** on `allowed_students` (checked before the code is sent, and again by a database trigger at account creation)
- Public name comes from the official list and is locked — no nicknames, no renaming, no impersonation
- Public directory of signed-up names, with public **letters received** and **lovely letters** counts
- Leaderboard ranked **only by Lovely letters**
- Max 3 recipients per day, 1 letter per person per day (day resets at
  midnight IST)
- Receiver can block the anonymous sender forever
- Ratings: Vulgar, Unsettling, Poor, Decent, Warm, Lovely (anyone can rate/flag)
- More than 3 Vulgar flags = automatic ban
- Admin sees who sent to whom (content shown only for Vulgar-flagged letters, so flags can be verified) and can restore banned users
- Banned accounts cannot send or rate

## Run locally (demo mode, no accounts needed)
```bash
npm install
npm run dev
```
Without Supabase keys the app runs with demo people/letters so you can see the UI.

## Go live free
1. Create a free project at supabase.com.
2. In Supabase SQL Editor, run `supabase/schema.sql`, then insert the
   2026 batch list into `allowed_students` (generate the INSERT from a
   name/roll CSV with `node scripts/make-allowed-students-sql.mjs
   students.csv`). Nobody can sign up until the list is inserted.
   If the site is already live on an earlier schema, do NOT re-run
   `schema.sql`: run `supabase/allowed-students-2026.sql` once instead
   (paste the generated INSERT into it first), and only then deploy the
   new frontend.
3. In Supabase Auth settings, enable Email sign-in. Add redirect URLs:
   `http://localhost:3000/auth/callback` and, after deploying,
   `https://YOUR-SITE.vercel.app/auth/callback`.
4. Copy `.env.example` to `.env.local` and fill in the Supabase URL + anon key
   (Project Settings → API).
5. Sign in once with your roll-number college email (it must be on
   the list). Your public name is set automatically from the list; your
   email is never shown. Then run the commented SQL at the bottom of
   `schema.sql` with your email to make yourself admin.
6. Deploy free on Vercel: import this repo, add the same env variables, deploy.
   Add the Vercel URL to Supabase Auth redirect URLs too.

## Anonymity model
Sender ids exist only in protected tables. Receivers query a view with no
sender column, and sending/rating/blocking happen through server-side
functions, so a receiver's browser never receives sender identity.
Admins can see sender → receiver for safety; the site states this openly.
