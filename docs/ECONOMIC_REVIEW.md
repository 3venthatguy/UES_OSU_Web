# UES Economic Review

The student journal page (`#economic-review`, nav label "Econ Review"). It lists published articles, opens each in a reader view, and has a comment thread under every article.

**Current state:** articles come from `src/data/economicReview.json` (three sample entries — replace before launch). Commenting is switched off (`COMMENTS_ENABLED = false`): the form renders disabled with a "Commenting opens soon" notice, and nothing typed is sent anywhere.

## Files

| File | Role |
| --- | --- |
| `src/components/EconomicReviewSection.tsx` | The page: index (featured article, section filter chips, search, card grid, submission call-out) and the article reader (header, abstract, body, PDF link, discussion, "More from the Review"). |
| `src/lib/economicReview.ts` | **The only data seam.** `fetchArticles`, `fetchComments`, `postComment`, `COMMENTS_ENABLED`, plus formatting helpers and `parseBody`. |
| `src/data/economicReview.json` | Local article source until Supabase is connected. |
| `src/types.ts` | `ReviewArticle`, `ReviewAuthor`, `ReviewComment`. |

The reader is component state (`openId`), not a URL — the app's hash router only knows whole pages and strips the hash on load, so articles aren't deep-linkable yet.

## Article body format

`body` is plain text, never rendered as HTML (safe to accept from submitters):

- Blank line → new paragraph
- `## Heading` → section heading
- `> Quote` → pull quote

## Connecting Supabase

The component only calls the async functions in `src/lib/economicReview.ts`, so the switch is confined to that file.

1. `npm install @supabase/supabase-js` and add `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` to `.env` and the GitHub Pages build workflow. The anon key is public by design; RLS is what protects the data.
2. Create the tables below.
3. In `economicReview.ts`, replace the bodies of `fetchArticles`, `fetchComments` and `postComment` with Supabase queries, mapping snake_case columns to the camelCase types. Set `COMMENTS_ENABLED = true`.
4. Add sign-in (e.g. Supabase magic link restricted to `@osu.edu`) before enabling comments, so every comment is tied to a real student account.

### Proposed schema (not yet applied)

```sql
create table public.review_articles (
  id           uuid primary key default gen_random_uuid(),
  title        text not null,
  subtitle     text not null default '',
  authors      jsonb not null default '[]',   -- [{ "name": "...", "details": "..." }]
  published_at date,
  category     text not null,
  issue        text not null default '',
  abstract     text not null,
  body         text not null,
  pdf_url      text not null default '',      -- or a Supabase Storage path
  featured     boolean not null default false,
  status       text not null default 'draft' check (status in ('draft', 'published')),
  created_at   timestamptz not null default now()
);

create table public.review_comments (
  id          uuid primary key default gen_random_uuid(),
  article_id  uuid not null references public.review_articles(id) on delete cascade,
  user_id     uuid not null default auth.uid() references auth.users(id),
  author_name text not null check (char_length(author_name) between 1 and 80),
  body        text not null check (char_length(body) between 1 and 2000),
  hidden      boolean not null default false,  -- moderation
  created_at  timestamptz not null default now()
);

alter table public.review_articles enable row level security;
alter table public.review_comments enable row level security;

create policy "published articles are public"
  on public.review_articles for select using (status = 'published');

create policy "visible comments are public"
  on public.review_comments for select using (not hidden);

create policy "signed-in users comment as themselves"
  on public.review_comments for insert to authenticated
  with check (user_id = auth.uid());
```

Editors publish and moderate through the Supabase dashboard (service role) at first; an in-site editor UI would need an `editors` table and matching RLS policies.

The length limits match `COMMENT_NAME_MAX_LENGTH` / `COMMENT_MAX_LENGTH` in `economicReview.ts` — keep them in step.
