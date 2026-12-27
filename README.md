# Portfolio

My site: https://adityasharma-one.vercel.app

Next.js (App Router) on Vercel, with Supabase for the projects, blog posts, pictures and contact messages.

## Run it

```bash
cp .env.example .env.local   # fill in the two Supabase values
npm install
npm run dev
```

`npm run lint` and `npm run build` should both pass before a push.

## Where things are

| Path | What it holds |
| --- | --- |
| `app/` | One folder per page, plus `app/api/` for the server side |
| `app/captain/` | The owner's page: add, edit and delete projects and posts |
| `app/design.css` | The design. `app/site.css` adds what the live site needs on top |
| `components/` | The page parts: posters, the carousel, the fridge demo, the forms |
| `lib/content.js` | Reads projects and posts for the public pages |
| `lib/server.js` | Sign-in and database calls for the owner's page |
| `supabase/migrations/` | The database tables and the rules on who can do what |

## How saving works

`/captain` signs in through Supabase and keeps the session in HttpOnly cookies. Each save goes to `app/api/manage`, which checks the owner again and then writes as that user, so the database rules have the final say. After a save the public pages rebuild on their next visit.

The owner is a row in `private.owners`. Signing up for an account does not make anyone an owner.

## Contact form

Messages are saved in the `messages` table. Set `WEB3FORMS_KEY` in Vercel to get a copy by email too.
