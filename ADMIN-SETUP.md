# Private portfolio editor setup

The editor is served at `/admin`. The portfolio remains public; editing requires the single owner account configured below. Supabase enforces the owner restriction with row-level security, and the image bucket permits only that owner to upload files.

## One-time setup

1. Create a Supabase project and add your own user in **Authentication → Users**. Keep public sign-ups disabled; use the dashboard to invite/create the owner account.
2. Open `admin-schema.sql`, replace both instances of `owner@example.com` with your exact sign-in email, and run it in the Supabase SQL Editor.
3. In **Project Settings → API**, copy the Project URL and anon/public key into `admin-config.js`. Set `ownerEmail` to the same email used in the SQL policies. Never use the service-role key in this website.
4. Commit and deploy the portfolio to Vercel. Open `https://chinmayportfolio.vercel.app/admin` and sign in.

The initial public portfolio remains as it is until content is saved from the editor. After saving, the profile fields, experience cards, certifications, and profile photo are read from Supabase. Experience descriptions use one bullet per line. The profile image must be an image smaller than 5 MB.

## Security notes

The browser anon key is public by design. Database writes and image uploads are restricted by Supabase policies to the configured email. Keep Supabase sign-ups disabled and do not commit any service-role key or account password.
