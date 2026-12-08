import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpenText,
  Clock,
  Download,
  MessageSquare,
  Newspaper,
  PenLine,
  Search,
  Send,
} from 'lucide-react';
import { Reveal, RevealButton } from './Reveal';
import { scrollToTop } from '../lib/smoothScroll';
import { contact } from '../lib/contact';
import {
  COMMENTS_ENABLED,
  COMMENT_MAX_LENGTH,
  COMMENT_NAME_MAX_LENGTH,
  fetchArticles,
  fetchComments,
  formatAuthors,
  formatReviewDate,
  parseBody,
  postComment,
  readingMinutes,
} from '../lib/economicReview';
import type { ReviewArticle, ReviewComment } from '../types';
import {
  BTN_ACCENT,
  BTN_MD,
  BTN_NEUTRAL,
  BTN_PRIMARY,
  BTN_SM,
  CARD,
  CARD_INTERACTIVE,
  FOCUS,
  INPUT,
  INPUT_MD,
  CONTAINER,
  PILL,
} from '../lib/styles';

const ALL = 'All';

const SUBMIT_HREF = `mailto:${contact.email}?subject=${encodeURIComponent('UES Economic Review Submission')}`;

// ── Shared bits ────────────────────────────────────────────────────────────

const ArticleMeta: React.FC<{ article: ReviewArticle; className?: string }> = ({ article, className = '' }) => (
  <p className={`flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#605753] ${className}`}>
    <span>{formatReviewDate(article.publishedAt)}</span>
    <span aria-hidden="true">·</span>
    <span className="inline-flex items-center gap-1">
      <Clock className="w-3.5 h-3.5" /> {readingMinutes(article)} min read
    </span>
  </p>
);

const CategoryPill: React.FC<{ category: string; tone?: 'light' | 'cream' }> = ({ category, tone = 'cream' }) => (
  <span className={`${PILL} ${tone === 'cream' ? 'bg-[#FDF8F1]' : 'bg-white'} text-[#B03A40]`}>{category}</span>
);

// ── Index view ─────────────────────────────────────────────────────────────

const FeaturedArticle: React.FC<{ article: ReviewArticle; onOpen: () => void }> = ({ article, onOpen }) => (
  <Reveal>
    <button
      type="button"
      onClick={onOpen}
      className={`${CARD_INTERACTIVE} ${FOCUS} w-full overflow-hidden text-left grid grid-cols-1 lg:grid-cols-5 group`}
    >
      <div className="lg:col-span-2 bg-[#B03A40] text-white p-6 sm:p-8 flex flex-col justify-between gap-8 min-h-48">
        <div className="flex flex-wrap items-center gap-2">
          <span className={`${PILL} bg-white/15 text-white`}>Featured</span>
          {article.issue && <span className="text-[11px] font-bold uppercase tracking-widest text-white/75">{article.issue}</span>}
        </div>
        <BookOpenText className="w-12 h-12 text-white/30" aria-hidden="true" />
      </div>

      <div className="lg:col-span-3 p-6 sm:p-8 flex flex-col gap-4">
        <CategoryPill category={article.category} />
        <div className="space-y-2">
          <h3 className="text-2xl sm:text-3xl font-black text-[#2D0A0C] leading-tight group-hover:text-[#B03A40] transition-colors">
            {article.title}
          </h3>
          {article.subtitle && <p className="text-base text-[#524B47]">{article.subtitle}</p>}
        </div>
        <p className="text-sm text-[#524B47] leading-relaxed">{article.abstract}</p>
        <div className="mt-auto pt-2 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-sm font-bold text-[#1C1817]">{formatAuthors(article)}</p>
            <ArticleMeta article={article} className="mt-1" />
          </div>
          <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#B03A40]">
            Read article <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </button>
  </Reveal>
);

const ArticleCard: React.FC<{ article: ReviewArticle; onOpen: () => void }> = ({ article, onOpen }) => (
  <RevealButton
    type="button"
    onClick={onOpen}
    className={`${CARD_INTERACTIVE} ${FOCUS} p-6 text-left flex flex-col gap-3 group`}
  >
    <div className="flex items-center justify-between gap-2">
      <CategoryPill category={article.category} />
      {article.issue && (
        <span className="text-[10px] font-bold uppercase tracking-widest text-[#605753] truncate">{article.issue}</span>
      )}
    </div>
    <h3 className="text-lg font-bold text-[#2D0A0C] leading-snug group-hover:text-[#B03A40] transition-colors">
      {article.title}
    </h3>
    <p className="text-sm text-[#524B47] leading-relaxed line-clamp-3">{article.abstract}</p>
    <div className="mt-auto pt-3 space-y-1">
      <p className="text-xs font-bold text-[#1C1817]">{formatAuthors(article)}</p>
      <ArticleMeta article={article} />
    </div>
  </RevealButton>
);

const SubmitCallout: React.FC = () => (
  <Reveal className={`${CARD} p-6 sm:p-8 flex flex-col md:flex-row md:items-center gap-6 justify-between`}>
    <div className="flex items-start gap-4">
      <div className="w-10 h-10 shrink-0 rounded-xl bg-[#F07B41]/10 text-[#F07B41] flex items-center justify-center">
        <PenLine className="w-5 h-5" />
      </div>
      <div className="space-y-1">
        <h3 className="text-lg font-bold text-[#2D0A0C]">Write for the Review</h3>
        <p className="text-sm text-[#524B47] leading-relaxed max-w-2xl">
          Any Ohio State undergraduate can submit original research, policy briefs, market commentary, or book
          reviews. Revised course papers are welcome. Send a draft and a short summary to the editorial board.
        </p>
      </div>
    </div>
    <a href={SUBMIT_HREF} className={`${BTN_ACCENT} ${BTN_MD} shrink-0 self-start md:self-auto`}>
      <Send className="w-4 h-4" />
      <span>Submit a piece</span>
    </a>
  </Reveal>
);

const ReviewIndex: React.FC<{
  articles: ReviewArticle[];
  onOpen: (id: string) => void;
}> = ({ articles, onOpen }) => {
  const [category, setCategory] = useState(ALL);
  const [query, setQuery] = useState('');

  const categories = useMemo(
    () => [ALL, ...new Set(articles.map((a) => a.category).filter(Boolean))],
    [articles],
  );

  const filtering = category !== ALL || query.trim() !== '';

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return articles.filter((a) => {
      if (category !== ALL && a.category !== category) return false;
      if (!q) return true;
      const haystack = [a.title, a.subtitle, a.abstract, a.category, ...a.authors.map((au) => au.name)]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [articles, category, query]);

  // The lead story only leads the unfiltered view; a search shows every match alike.
  const featured = filtering ? undefined : articles.find((a) => a.featured) ?? articles[0];
  const grid = featured ? visible.filter((a) => a.id !== featured.id) : visible;

  if (articles.length === 0) {
    return (
      <Reveal className={`${CARD} p-8 text-center text-sm text-[#605753] max-w-2xl mx-auto`}>
        The first issue of the Review is in the works. Check back soon.
      </Reveal>
    );
  }

  return (
    <div className="space-y-8">
      {/* Toolbar */}
      <Reveal className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by section">
          {categories.map((c) => {
            const active = c === category;
            return (
              <button
                key={c}
                type="button"
                aria-pressed={active}
                onClick={() => setCategory(c)}
                className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-colors ${FOCUS} ${
                  active ? 'bg-[#B03A40] text-white' : 'bg-white text-[#524B47] hover:text-[#2D0A0C] hover:bg-[#F3E9DC]'
                }`}
              >
                {c}
              </button>
            );
          })}
        </div>
        <label className="relative md:w-72">
          <span className="sr-only">Search articles</span>
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#605753]" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search titles, authors…"
            className={`${INPUT} ${INPUT_MD} pl-10 bg-white`}
          />
        </label>
      </Reveal>

      {featured && <FeaturedArticle article={featured} onOpen={() => onOpen(featured.id)} />}

      {grid.length > 0 ? (
        <Reveal stagger className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {grid.map((article) => (
            <ArticleCard key={article.id} article={article} onOpen={() => onOpen(article.id)} />
          ))}
        </Reveal>
      ) : (
        filtering && (
          <div className={`${CARD} p-8 text-center text-sm text-[#605753]`}>
            No articles match that search.{' '}
            <button
              type="button"
              onClick={() => {
                setCategory(ALL);
                setQuery('');
              }}
              className={`font-bold text-[#B03A40] underline underline-offset-2 rounded ${FOCUS}`}
            >
              Clear filters
            </button>
          </div>
        )
      )}
    </div>
  );
};

// ── Reader view ────────────────────────────────────────────────────────────

const ArticleBody: React.FC<{ body: string }> = ({ body }) => {
  const blocks = useMemo(() => parseBody(body), [body]);
  return (
    <div className="space-y-5 text-[17px] leading-[1.75] text-[#2A2422]">
      {blocks.map((block, i) => {
        if (block.kind === 'heading') {
          return (
            <h3 key={i} className="pt-4 text-xl sm:text-2xl font-black text-[#2D0A0C] leading-snug">
              {block.text}
            </h3>
          );
        }
        if (block.kind === 'quote') {
          return (
            <blockquote key={i} className="my-8 rounded-2xl bg-white p-6 sm:p-8 text-lg sm:text-xl font-bold text-[#B03A40] leading-snug">
              {block.text}
            </blockquote>
          );
        }
        return (
          <p key={i} className="whitespace-pre-line">
            {block.text}
          </p>
        );
      })}
    </div>
  );
};

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join('');
}

const CommentThread: React.FC<{ articleId: string }> = ({ articleId }) => {
  const [comments, setComments] = useState<ReviewComment[] | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [name, setName] = useState('');
  const [body, setBody] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setComments(null);
    setLoadError(false);
    fetchComments(articleId)
      .then((rows) => !cancelled && setComments(rows))
      .catch(() => !cancelled && setLoadError(true));
    return () => {
      cancelled = true;
    };
  }, [articleId]);

  const canSubmit = COMMENTS_ENABLED && !submitting && name.trim() !== '' && body.trim() !== '';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      const created = await postComment({ articleId, authorName: name.trim(), body: body.trim() });
      setComments((prev) => [...(prev ?? []), created]);
      setBody('');
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Your comment could not be posted.');
    } finally {
      setSubmitting(false);
    }
  };

  const count = comments?.length ?? 0;

  return (
    <section aria-labelledby="review-discussion" className="space-y-6">
      <h3 id="review-discussion" className="flex items-center gap-2 text-xl font-black text-[#2D0A0C]">
        <MessageSquare className="w-5 h-5 text-[#F07B41]" />
        Discussion
        {count > 0 && <span className="text-sm font-bold text-[#605753]">({count})</span>}
      </h3>

      <form onSubmit={handleSubmit} className={`${CARD} p-5 sm:p-6 space-y-4`}>
        {!COMMENTS_ENABLED && (
          <p className="rounded-xl bg-[#F07B41]/10 px-4 py-3 text-sm text-[#7A3A1A]">
            Commenting opens soon. Once student accounts launch you'll be able to join the discussion here.
          </p>
        )}
        <fieldset disabled={!COMMENTS_ENABLED || submitting} className="space-y-3 disabled:opacity-60">
          <legend className="sr-only">Leave a comment</legend>
          <label className="block space-y-1.5">
            <span className="text-xs font-bold text-[#1C1817]">Name</span>
            <input
              type="text"
              value={name}
              maxLength={COMMENT_NAME_MAX_LENGTH}
              onChange={(e) => setName(e.target.value)}
              autoComplete="name"
              className={`${INPUT} ${INPUT_MD}`}
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-bold text-[#1C1817]">Comment</span>
            <textarea
              value={body}
              maxLength={COMMENT_MAX_LENGTH}
              onChange={(e) => setBody(e.target.value)}
              rows={4}
              placeholder="Share a question, a counterpoint, or a source the authors should see."
              className={`${INPUT} ${INPUT_MD} resize-y`}
            />
          </label>
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs text-[#605753]">
              {body.length}/{COMMENT_MAX_LENGTH}
            </span>
            <button type="submit" disabled={!canSubmit} className={`${BTN_PRIMARY} ${BTN_SM} disabled:cursor-not-allowed`}>
              <Send className="w-3.5 h-3.5" />
              <span>{submitting ? 'Posting…' : 'Post comment'}</span>
            </button>
          </div>
          {submitError && (
            <p role="alert" className="text-sm font-bold text-[#B03A40]">
              {submitError}
            </p>
          )}
        </fieldset>
      </form>

      {loadError ? (
        <p className="text-sm text-[#605753]">Comments couldn't be loaded. Try again in a moment.</p>
      ) : comments === null ? (
        <p className="text-sm text-[#605753]">Loading comments…</p>
      ) : comments.length === 0 ? (
        COMMENTS_ENABLED && <p className="text-sm text-[#605753]">No comments yet. Start the conversation.</p>
      ) : (
        <ul className="space-y-3">
          {comments.map((c) => (
            <li key={c.id} className={`${CARD} p-5 flex gap-4`}>
              <div
                aria-hidden="true"
                className="w-9 h-9 shrink-0 rounded-full bg-[#B03A40]/10 text-[#B03A40] flex items-center justify-center text-xs font-black"
              >
                {initials(c.authorName)}
              </div>
              <div className="min-w-0 space-y-1">
                <p className="text-sm">
                  <span className="font-bold text-[#1C1817]">{c.authorName}</span>{' '}
                  <span className="text-xs text-[#605753]">{formatReviewDate(c.createdAt)}</span>
                </p>
                <p className="text-sm text-[#2A2422] leading-relaxed whitespace-pre-line break-words">{c.body}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

const ArticleReader: React.FC<{
  article: ReviewArticle;
  more: ReviewArticle[];
  onBack: () => void;
  onOpen: (id: string) => void;
}> = ({ article, more, onBack, onOpen }) => (
  <div className="space-y-12">
    <Reveal>
      <button type="button" onClick={onBack} className={`group ${BTN_NEUTRAL} ${BTN_SM}`}>
        <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-0.5" />
        <span>All articles</span>
      </button>
    </Reveal>

    <article className="max-w-3xl mx-auto space-y-10">
      {/* Article header */}
      <Reveal className="space-y-5">
        <div className="flex flex-wrap items-center gap-3">
          <CategoryPill category={article.category} tone="light" />
          {article.issue && (
            <span className="text-[11px] font-bold uppercase tracking-widest text-[#605753]">{article.issue}</span>
          )}
        </div>
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-[#2D0A0C] tracking-tight leading-[1.1]">
          {article.title}
        </h2>
        {article.subtitle && <p className="text-lg sm:text-xl text-[#524B47] leading-relaxed">{article.subtitle}</p>}

        <div className="flex flex-wrap items-end justify-between gap-4 pt-2">
          <div className="space-y-2">
            <ul className="flex flex-wrap gap-x-5 gap-y-1">
              {article.authors.map((author) => (
                <li key={author.name} className="text-sm">
                  <span className="font-bold text-[#1C1817]">{author.name}</span>
                  {author.details && <span className="text-[#605753]"> · {author.details}</span>}
                </li>
              ))}
            </ul>
            <ArticleMeta article={article} />
          </div>
          {article.pdfUrl && (
            <a
              href={article.pdfUrl}
              target="_blank"
              rel="noreferrer"
              aria-label={`Download the full paper for ${article.title} as a PDF (opens in a new tab)`}
              className={`${BTN_PRIMARY} ${BTN_SM}`}
            >
              <Download className="w-3.5 h-3.5" />
              <span>Full paper (PDF)</span>
            </a>
          )}
        </div>
      </Reveal>

      {/* Abstract */}
      <Reveal className={`${CARD} p-6 sm:p-7 space-y-2`}>
        <span className="text-[10px] font-bold uppercase tracking-widest text-[#F07B41]">Abstract</span>
        <p className="text-base text-[#2A2422] leading-relaxed">{article.abstract}</p>
      </Reveal>

      <Reveal>
        <ArticleBody body={article.body} />
      </Reveal>

      <div className="h-0.5 bg-[#EADBCE] rounded-full" aria-hidden="true" />

      <Reveal>
        <CommentThread articleId={article.id} />
      </Reveal>
    </article>

    {more.length > 0 && (
      <div className="space-y-6">
        <Reveal>
          <h3 className="text-xl font-black text-[#2D0A0C]">More from the Review</h3>
        </Reveal>
        <Reveal stagger className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {more.map((a) => (
            <ArticleCard key={a.id} article={a} onOpen={() => onOpen(a.id)} />
          ))}
        </Reveal>
      </div>
    )}
  </div>
);

// ── Page ───────────────────────────────────────────────────────────────────

interface EconomicReviewSectionProps {
  onNavigate: (id: string) => void;
}

export const EconomicReviewSection: React.FC<EconomicReviewSectionProps> = () => {
  const [articles, setArticles] = useState<ReviewArticle[] | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchArticles()
      .then((rows) => !cancelled && setArticles(rows))
      .catch(() => !cancelled && setLoadError(true));
    return () => {
      cancelled = true;
    };
  }, []);

  const open = (id: string | null) => {
    setOpenId(id);
    scrollToTop(true);
  };

  const current = openId ? articles?.find((a) => a.id === openId) : undefined;

  return (
    <section id="economic-review" className="pt-12 sm:pt-16 pb-20 bg-[#FDF8F1]">
      <div className={`${CONTAINER} space-y-12`}>
        {current ? (
          <ArticleReader
            key={current.id}
            article={current}
            more={(articles ?? []).filter((a) => a.id !== current.id).slice(0, 3)}
            onBack={() => open(null)}
            onOpen={open}
          />
        ) : (
          <>
            {/* Page Header */}
            <Reveal className="text-center max-w-3xl mx-auto space-y-4">
              <span className={`${PILL} tracking-widest bg-white text-[#B03A40]`}>
                <Newspaper className="w-3.5 h-3.5 text-[#F07B41]" /> Student Journal
              </span>
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-[#2D0A0C] tracking-tight">
                The UES Economic Review
              </h2>
              <p className="text-base sm:text-lg text-[#524B47] leading-relaxed">
                Original research, policy analysis, and commentary written and edited by Ohio State undergraduates.
              </p>
            </Reveal>

            {loadError ? (
              <div className={`${CARD} p-8 text-center text-sm text-[#605753] max-w-2xl mx-auto`}>
                The Review couldn't be loaded. Refresh the page to try again.
              </div>
            ) : articles === null ? (
              <div className="text-center text-sm text-[#605753]">Loading articles…</div>
            ) : (
              <ReviewIndex articles={articles} onOpen={open} />
            )}

            <SubmitCallout />
          </>
        )}
      </div>
    </section>
  );
};
