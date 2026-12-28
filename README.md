# Pratik Singh · Portfolio

A minimalist one-page portfolio with a private admin area at `/admin` for editing all content.

**Live site:** https://pratik-singh-portfolio-nine.vercel.app

- **Stack:** Next.js 16 (App Router, Cache Components), TypeScript, Tailwind CSS 4, PostgreSQL with Prisma 6.
- **Content:** stored as one validated JSON document per state (`draft` and `published`) in the `ContentDocument` table.
- **Public pages** are server-rendered from the published content and cached. Clicking **Publish** in admin refreshes them.
- **No analytics, trackers, CMS or paid services.**

## Site features

- Pages: `/` (home), `/projects` (filter by tag + search), `/projects/[slug]` (case study with gallery lightbox and previous/next), `/journey`, `/contact`, and a custom 404.
- Sticky nav with scroll-spy and a progress bar, mobile drawer (Escape closes, focus trapped), skip link, light/dark theme.
- Keyboard shortcuts: `g` then `p` (projects), `t` (theme), `/` (search), `?` (help), `b` (a small surprise).
- Animations are subtle and short and respect `prefers-reduced-motion`. Scroll reveals use CSS plus one IntersectionObserver; [Motion](https://motion.dev) is loaded only on `/projects` for the filter grid.
- Admin → **Motion and extras** turns animations, cursor glow, shortcuts and the easter egg on or off. Hero phrases and stats are edited under **Home**, and project tags, case-study sections and gallery images in each project.

## Requirements

- Node.js 20.9 or newer
- PostgreSQL: Docker for local development, or a free Neon database

## Setup (local)

```bash
npm install                       # also runs `prisma generate`
cp .env.example .env              # then fill in the values (see below)
docker compose up -d              # local Postgres on port 5433
npm run db:migrate                # create the table
npm run db:seed                   # load the portfolio content
npm run admin:hash                # create your admin password hash, paste it into .env
npm run dev                       # http://localhost:3000 and http://localhost:3000/admin
```

The Docker database listens on **port 5433**, so it doesn't clash with a locally installed PostgreSQL.

### Environment variables

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Postgres connection. On Neon, use the **pooled** connection string. |
| `DIRECT_URL` | Direct (non-pooled) connection used by migrations. Locally it is the same as `DATABASE_URL`. |
| `SITE_URL` | Public URL, e.g. `https://your-domain.com`. Used for canonical links, Open Graph and the sitemap. |
| `ADMIN_EMAIL` | The email you log in with. |
| `ADMIN_PASSWORD_HASH` | Output of `npm run admin:hash`. |
| `SESSION_SECRET` | Random string of 32+ characters: `node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"` |

In production the server **refuses to start** if `ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH` or `SESSION_SECRET` is missing or invalid. There is no default password.

## Admin login

1. Run `npm run admin:hash` and type a password (at least 12 characters) twice. Input is hidden.
2. It prints `ADMIN_PASSWORD_HASH=...`. Put that line in `.env`, or in Vercel's environment variables.
3. Restart the server or redeploy. Changing the hash signs out every existing session.

The printed value is a base64-encoded bcrypt hash. Raw bcrypt hashes contain `$`, which `.env` loaders would try to expand as variables. Raw hashes are accepted too.

### How the admin area works

- Every edit is saved to the **draft**. **Preview draft** shows it at `/preview`, and only you can see it. **Publish** makes it live. **Discard changes** resets the draft to what is live.
- **Placeholders:** empty fields never render on the public site. The dashboard lists placeholders still to fill in: your SwasthyaConnect role, the "Currently" line, the Campus dashboard link, clubs and hidden chips.
- **Screenshots and output snippets:** each project page in admin has a **Screenshots** panel (upload PNG, JPEG, WebP or GIF; large images are resized to 2000 px WebP in the browser, 4 MB max each, 16 per project) and an **Output snippets** panel (database query results, test runs, API responses, shown as plain text with spacing kept, 8 per project). Uploads are stored in Postgres (`MediaAsset`) and served at `/media/<id>`. Captions and order are edited in the gallery box; the first image is the cover. **Export and import → Uploaded images** deletes uploads that nothing uses any more.
- **Hackathons:** Admin → **Hackathons** edits each entry (result, problem statement, theme or track, team, summary, deck PDF link, deck slides, photos and certificates) and uploads images for both galleries. The home page section (on/off under **Home page**) is a compact timeline in the admin order; each entry with details links to its own page (`/hackathons/<id without h->`) with the summary, photos and the deck PDF embedded. Slide images are only shown when an entry has no deck PDF. An entry with only a name and year stays a short line. Linking a project adds a note to its case study; FarmLink is linked to SIH 2024 and Hack MIT-WPU 2025.
- **Bundled content:** `public/shots/` holds screenshots from local runs of the projects, hackathon deck slides and photos, `public/decks/` the deck PDFs; `src/lib/content/project-media.ts` and `hackathons.ts` list them. After a deploy, the admin **Dashboard** offers **Add them to the draft**, which fills in only what is missing and never changes your edits (a few first-version mistakes are corrected only while their text is unchanged). `npm run content:media` does the same from the command line (`-- --dry` to preview).
- **Export and import:** download one JSON backup, which holds both the draft and the live content. Importing replaces the draft only.

### Security

- Single admin. The password is checked against the bcrypt hash in the environment, and an unknown email still runs one bcrypt comparison, so response timing doesn't reveal which field was wrong.
- **Session:** an HMAC-signed cookie, `HttpOnly`, `SameSite=Lax`, `Secure` in production, expiring after 7 days.
- **Login rate limit:** 5 attempts per 15 minutes per IP, kept in memory. On serverless hosts each instance keeps its own counter.
- **CSRF:** every admin mutation carries a token bound to the session, checked on the server. Next.js server actions also reject cross-origin requests.
- **Session checks:** the proxy redirects `/admin` and `/preview` without a session, and every admin page, server action and the export route checks the session again on the server.
- **Validation:** all input is validated on the server with zod: lengths, http/https-only URLs, unique slugs, and accent-colour contrast.
- **Plain text only:** content is rendered as plain text, and admin-entered HTML is never rendered.
- **Search engines:** `/admin` and `/preview` are disallowed in `robots.txt` and sent with `X-Robots-Tag: noindex`.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build (`prisma generate` + `next build`) |
| `npm start` | Run the production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | Generate route types, then `tsc --noEmit` |
| `npm test` | Unit tests for auth logic and content validation (Node's built-in test runner) |
| `npm run db:migrate` | Apply migrations (`prisma migrate deploy`) |
| `npm run db:seed` | Load seed content if missing. Safe to re-run. `npm run db:seed -- --force` resets to the seed and **overwrites your edits**. |
| `npm run admin:hash` | Create the admin password hash |
| `npm run content:media` | Add the bundled project screenshots and output snippets to the draft (only what is missing) |

## Deploy to Vercel (free tier)

1. Create a free Neon project. Copy the **pooled** connection string (its host contains `-pooler`) and the **direct** connection string.
2. From your machine, point `.env` at Neon (`DATABASE_URL` = pooled, `DIRECT_URL` = direct), then run:
   ```bash
   npm run db:migrate
   npm run db:seed
   ```
3. Push the repository to GitHub and import it in Vercel. The framework preset is Next.js. Vercel runs `npm run vercel-build`, which applies pending database migrations (`prisma migrate deploy`, using `DIRECT_URL`) before building.
4. In Vercel → Settings → Environment Variables, add `DATABASE_URL`, `DIRECT_URL`, `SITE_URL`, `ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH` and `SESSION_SECRET`.
5. Deploy, then sign in at `https://your-domain/admin`.

If the database can't be reached during a build, the build uses the seed content and replaces it with the real data within a few minutes.

## Project layout

```
prisma/              schema, migration, seed script
scripts/             admin:hash
src/app/             public pages, /admin, /preview, sitemap, robots, OG image
src/components/      site/ (public UI) and admin/ (forms)
src/lib/auth/        sessions, CSRF, passwords, rate limit, config
src/lib/content/     schema (validation), seed data, store (DB access)
tests/               unit tests
```

## Author

Designed and built by **Pratik Singh** · [GitHub](https://github.com/Pratik-Singh-01) · [LinkedIn](https://www.linkedin.com/in/pratik-singh-1b016227b/)
