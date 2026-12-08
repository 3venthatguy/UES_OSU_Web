/**
 * UES Economic Review data access.
 *
 * Every read and write the Review page makes goes through the functions in this
 * file, and they are all async on purpose: today articles come from
 * `src/data/economicReview.json` and commenting is switched off, but once
 * Supabase is connected these bodies become `supabase.from(...)` calls and
 * nothing in `EconomicReviewSection.tsx` has to change. See
 * docs/ECONOMIC_REVIEW.md for the planned tables and the swap-over steps.
 */
import reviewData from '../data/economicReview.json';
import type { ReviewArticle, ReviewComment } from '../types';

/**
 * False until a backend can store comments. While false the page shows the
 * comment thread as "coming soon" rather than accepting text it would lose.
 */
export const COMMENTS_ENABLED = false;

/** Cast because an empty JSON array would infer as `never[]`. */
const LOCAL_ARTICLES = reviewData.articles as ReviewArticle[];

/** Newest first. */
export async function fetchArticles(): Promise<ReviewArticle[]> {
  return [...LOCAL_ARTICLES].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

/** Oldest first, so a thread reads top to bottom. */
export async function fetchComments(_articleId: string): Promise<ReviewComment[]> {
  return [];
}

export interface NewComment {
  articleId: string;
  authorName: string;
  body: string;
}

export const COMMENT_MAX_LENGTH = 2000;
export const COMMENT_NAME_MAX_LENGTH = 80;

export async function postComment(_comment: NewComment): Promise<ReviewComment> {
  throw new Error('Commenting is not available yet.');
}

// ── Presentation helpers ──────────────────────────────────────────────────

/** "December 1, 2026". Read as UTC so a date-only string never slips a day. */
export function formatReviewDate(iso: string): string {
  const date = new Date(iso.length === 10 ? `${iso}T00:00:00Z` : iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: iso.length === 10 ? 'UTC' : undefined,
  });
}

/** Whole minutes at ~230 words a minute, never under 1. */
export function readingMinutes(article: ReviewArticle): number {
  const words = article.body.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 230));
}

/** "Ada Lovelace", "Ada Lovelace & Alan Turing", "A, B & C". */
export function formatAuthors(article: ReviewArticle): string {
  const names = article.authors.map((a) => a.name);
  if (names.length <= 1) return names[0] ?? '';
  return `${names.slice(0, -1).join(', ')} & ${names[names.length - 1]}`;
}

export type BodyBlock =
  | { kind: 'heading'; text: string }
  | { kind: 'quote'; text: string }
  | { kind: 'paragraph'; text: string };

/** Splits `ReviewArticle.body` into blocks. Rendered as text, never as HTML. */
export function parseBody(body: string): BodyBlock[] {
  return body
    .replace(/\r\n/g, '\n')
    .split(/\n\s*\n/)
    .map((chunk) => chunk.trim())
    .filter(Boolean)
    .map((chunk): BodyBlock => {
      if (chunk.startsWith('## ')) return { kind: 'heading', text: chunk.slice(3).trim() };
      if (chunk.startsWith('> ')) return { kind: 'quote', text: chunk.slice(2).trim() };
      return { kind: 'paragraph', text: chunk };
    });
}
