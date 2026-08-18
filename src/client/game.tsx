import './index.css';

import { StrictMode, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { navigateTo } from '@devvit/web/client';
import Sentiment from 'sentiment';
import type { RedditPost, SubredditResponse } from '../shared/api';

const sentiment = new Sentiment();

type SentimentType = 'Positive' | 'Neutral' | 'Negative';

type AnalyzedPost = RedditPost & {
  sentiment: {
    score: number;
    comparative: number;
    type: SentimentType;
  };
};

const popularSubreddits = [
  'javascript',
  'programming',
  'webdev',
  'reactjs',
  'technology',
  'gaming',
  'movies',
  'books',
];

const cleanSubreddit = (value: string) =>
  value
    .trim()
    .replace(/^r\//i, '')
    .replace(/^\/+|\/+$/g, '');

const analyzePost = (post: RedditPost): AnalyzedPost => {
  const result = sentiment.analyze(post.title);

  const type: SentimentType =
    result.score > 0
      ? 'Positive'
      : result.score < 0
        ? 'Negative'
        : 'Neutral';

  return {
    ...post,
    sentiment: {
      score: result.score,
      comparative: result.comparative,
      type,
    },
  };
};

const formatNumber = (value: number) => {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(1)}K`;
  return value.toString();
};

const timeAgo = (timestamp: number) => {
  const minutes = Math.floor((Date.now() - timestamp * 1000) / 60_000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
};

const sentimentClasses: Record<SentimentType, string> = {
  Positive: 'border-emerald-500/20 bg-emerald-500/10 text-emerald-400',
  Neutral: 'border-yellow-500/20 bg-yellow-500/10 text-yellow-400',
  Negative: 'border-red-500/20 bg-red-500/10 text-red-400',
};

function Header() {
  return (
    <header className="border-b border-white/10 bg-black/20 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-5 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-orange-500/15 ring-1 ring-orange-400/20">
            <span className="text-xl">✦</span>
          </div>
          <div>
            <h1 className="text-lg font-bold text-white sm:text-xl">
              The Subreddit Vibe Check
            </h1>
            <p className="text-xs text-zinc-500">Understand the mood of Reddit</p>
          </div>
        </div>

        <div className="hidden items-center gap-2 text-sm text-zinc-400 sm:flex">
          <span>●</span>
          Client-side sentiment analysis
        </div>
      </div>
    </header>
  );
}

function SearchBox({
  value,
  onChange,
  onSearch,
  loading,
}: {
  value: string;
  onChange: (value: string) => void;
  onSearch: () => void;
  loading: boolean;
}) {
  const [showPopular, setShowPopular] = useState(false);

  return (
    <section className="relative overflow-visible rounded-3xl border border-white/10 bg-white/[0.035] p-5 shadow-2xl shadow-black/20 sm:p-7">
      <div className="mb-5">
        <div className="mb-2 flex items-center gap-2">
          <span className="text-orange-400">✦</span>
          <h2 className="text-lg font-semibold text-white">Check a subreddit</h2>
        </div>
        <p className="text-sm text-zinc-500">
          Enter a subreddit to analyze the sentiment of its 50 hottest posts.
        </p>
      </div>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          onSearch();
          setShowPopular(false);
        }}
        className="flex flex-col gap-3 sm:flex-row"
      >
        <div className="relative flex-1">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500">r/</span>
          <input
            value={value}
            onChange={(event) => onChange(event.target.value)}
            onFocus={() => setShowPopular(true)}
            placeholder="javascript"
            aria-label="Subreddit name"
            className="h-12 w-full rounded-xl border border-white/10 bg-black/30 pl-10 pr-4 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-orange-500/50 focus:ring-2 focus:ring-orange-500/10"
          />

          {showPopular && (
            <div className="absolute left-0 right-0 top-14 z-30 overflow-hidden rounded-xl border border-white/10 bg-zinc-900 shadow-2xl">
              <div className="border-b border-white/10 px-4 py-3 text-xs font-medium uppercase tracking-wider text-zinc-500">
                Popular subreddits
              </div>
              <div className="grid grid-cols-2 gap-1 p-2">
                {popularSubreddits.map((name) => (
                  <button
                    key={name}
                    type="button"
                    onClick={() => {
                      onChange(name);
                      setShowPopular(false);
                    }}
                    className="rounded-lg px-3 py-2 text-left text-sm text-zinc-300 transition hover:bg-white/5 hover:text-white"
                  >
                    r/{name}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={loading || !value.trim()}
          className="h-12 rounded-xl bg-orange-500 px-6 text-sm font-semibold text-white transition hover:bg-orange-400 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? 'Analyzing...' : 'Analyze Vibe'}
        </button>
      </form>
    </section>
  );
}

function StatCard({
  title,
  value,
  subtitle,
}: {
  title: string;
  value: string | number;
  subtitle: string;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.035] p-5 transition hover:border-white/15 hover:bg-white/[0.05]">
      <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">{title}</p>
      <p className="mt-3 text-2xl font-bold text-white">{value}</p>
      <p className="mt-1 text-xs text-zinc-500">{subtitle}</p>
    </div>
  );
}

function VibeSummary({
  stats,
  subreddit,
}: {
  stats: {
    total: number;
    positive: number;
    neutral: number;
    negative: number;
    positivePercentage: number;
    neutralPercentage: number;
    negativePercentage: number;
    averageScore: number;
    vibe: string;
  };
  subreddit: string;
}) {
  const segments = [
    {
      label: 'Positive',
      percentage: stats.positivePercentage,
      count: stats.positive,
      color: 'bg-emerald-400',
      text: 'text-emerald-400',
    },
    {
      label: 'Neutral',
      percentage: stats.neutralPercentage,
      count: stats.neutral,
      color: 'bg-yellow-400',
      text: 'text-yellow-400',
    },
    {
      label: 'Negative',
      percentage: stats.negativePercentage,
      count: stats.negative,
      color: 'bg-red-400',
      text: 'text-red-400',
    },
  ];

  return (
    <section className="rounded-3xl border border-white/10 bg-white/[0.035] p-5 sm:p-7">
      <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <span className="text-orange-400">◉</span>
            <h2 className="font-semibold text-white">Vibe breakdown</h2>
          </div>
          <p className="text-sm text-zinc-500">
            Sentiment analysis of titles in r/{subreddit}
          </p>
        </div>
        <div className="rounded-full border border-white/10 bg-black/20 px-4 py-2 text-sm text-zinc-400">
          Overall: <span className="font-semibold text-white">{stats.vibe}</span>
        </div>
      </div>

      <div className="mb-6 flex h-4 overflow-hidden rounded-full bg-zinc-800">
        {segments.map((segment) => (
          <div
            key={segment.label}
            className={`${segment.color} transition-all duration-700`}
            style={{ width: `${segment.percentage}%` }}
          />
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {segments.map((segment) => (
          <div key={segment.label} className="rounded-2xl border border-white/5 bg-black/20 p-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-zinc-400">{segment.label}</span>
              <span className={`font-semibold ${segment.text}`}>{segment.percentage}%</span>
            </div>
            <p className="mt-3 text-xs text-zinc-600">
              {segment.count} of {stats.total} posts
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

function PostCard({ post, index }: { post: AnalyzedPost; index: number }) {
  return (
    <article className="group rounded-2xl border border-white/10 bg-white/[0.025] p-5 transition hover:border-orange-500/20 hover:bg-white/[0.04]">
      <div className="flex gap-4">
        <div className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/5 text-xs font-semibold text-zinc-500 sm:flex">
          {index + 1}
        </div>

        <div className="min-w-0 flex-1">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <span
              className={`rounded-full border px-2.5 py-1 text-xs font-medium ${sentimentClasses[post.sentiment.type]}`}
            >
              {post.sentiment.type} ({post.sentiment.score})
            </span>
            <span className="text-xs text-zinc-600">{timeAgo(post.createdUtc)}</span>
          </div>

          <button
            type="button"
            onClick={() => navigateTo(post.permalink)}
            className="block text-left text-base font-semibold leading-6 text-zinc-100 transition group-hover:text-orange-300"
          >
            {post.title}
          </button>

          <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-zinc-500">
            <span>↑ {formatNumber(post.score)}</span>
            <span>💬 {formatNumber(post.comments)}</span>
            <span>u/{post.author}</span>
            {post.domain && <span className="max-w-[180px] truncate">{post.domain}</span>}
          </div>
        </div>
      </div>
    </article>
  );
}

function Dashboard({ posts, subreddit }: { posts: AnalyzedPost[]; subreddit: string }) {
  const [filter, setFilter] = useState<'All' | SentimentType>('All');
  const [sort, setSort] = useState<'reddit' | 'sentiment' | 'score' | 'comments'>('reddit');

  const stats = useMemo(() => {
    const positive = posts.filter((post) => post.sentiment.type === 'Positive').length;
    const neutral = posts.filter((post) => post.sentiment.type === 'Neutral').length;
    const negative = posts.filter((post) => post.sentiment.type === 'Negative').length;
    const averageScore =
      posts.length > 0
        ? posts.reduce((sum, post) => sum + post.sentiment.score, 0) / posts.length
        : 0;

    return {
      total: posts.length,
      positive,
      neutral,
      negative,
      positivePercentage: posts.length ? Math.round((positive / posts.length) * 100) : 0,
      neutralPercentage: posts.length ? Math.round((neutral / posts.length) * 100) : 0,
      negativePercentage: posts.length ? Math.round((negative / posts.length) * 100) : 0,
      averageScore: Number(averageScore.toFixed(2)),
      vibe: averageScore > 0.5 ? 'Positive' : averageScore < -0.5 ? 'Negative' : 'Neutral',
    };
  }, [posts]);

  const visiblePosts = useMemo(() => {
    const result = filter === 'All'
      ? [...posts]
      : posts.filter((post) => post.sentiment.type === filter);

    if (sort === 'sentiment') result.sort((a, b) => b.sentiment.score - a.sentiment.score);
    if (sort === 'score') result.sort((a, b) => b.score - a.score);
    if (sort === 'comments') result.sort((a, b) => b.comments - a.comments);

    return result;
  }, [filter, posts, sort]);

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-zinc-500">Analysis for</p>
          <h2 className="mt-1 text-xl font-semibold text-white">r/{subreddit}</h2>
        </div>
        <span className="hidden rounded-full border border-white/10 bg-white/[0.035] px-3 py-1.5 text-xs text-zinc-500 sm:block">
          Top 50 Hot Posts
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Posts analyzed" value={stats.total} subtitle="Hot posts from Reddit" />
        <StatCard title="Positive" value={`${stats.positivePercentage}%`} subtitle={`${stats.positive} positive titles`} />
        <StatCard title="Negative" value={`${stats.negativePercentage}%`} subtitle={`${stats.negative} negative titles`} />
        <StatCard title="Overall vibe" value={stats.vibe} subtitle={`Average score: ${stats.averageScore}`} />
      </div>

      <VibeSummary stats={stats} subreddit={subreddit} />

      <section>
        <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-semibold text-white">Hot posts</h2>
              <span className="rounded-full bg-white/5 px-2 py-0.5 text-xs text-zinc-500">{visiblePosts.length}</span>
            </div>
            <p className="mt-1 text-sm text-zinc-600">
              Titles analyzed with the client-side Sentiment library
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <select
              value={filter}
              onChange={(event) => setFilter(event.target.value as 'All' | SentimentType)}
              className="rounded-lg border border-white/10 bg-zinc-900 px-3 py-2 text-xs text-zinc-300 outline-none"
            >
              <option value="All">All sentiment</option>
              <option value="Positive">Positive</option>
              <option value="Neutral">Neutral</option>
              <option value="Negative">Negative</option>
            </select>

            <select
              value={sort}
              onChange={(event) => setSort(event.target.value as typeof sort)}
              className="rounded-lg border border-white/10 bg-zinc-900 px-3 py-2 text-xs text-zinc-300 outline-none"
            >
              <option value="reddit">Reddit order</option>
              <option value="sentiment">Sentiment score</option>
              <option value="score">Reddit score</option>
              <option value="comments">Comments</option>
            </select>
          </div>
        </div>

        <div className="space-y-3">
          {visiblePosts.map((post, index) => (
            <PostCard key={post.id} post={post} index={index} />
          ))}
        </div>
      </section>
    </div>
  );
}

function App() {
  const [subreddit, setSubreddit] = useState('javascript');
  const [activeSubreddit, setActiveSubreddit] = useState('');
  const [posts, setPosts] = useState<AnalyzedPost[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const analyzeSubreddit = async () => {
    const clean = cleanSubreddit(subreddit);

    if (!clean) {
      setError('Please enter a subreddit name.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch(`/api/reddit/${encodeURIComponent(clean)}/hot`);
      const data: SubredditResponse = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.success ? 'Unable to fetch posts.' : data.message);
      }

      const analyzed = data.posts.slice(0, 50).map(analyzePost);

      setPosts(analyzed);
      setActiveSubreddit(data.subreddit);
    } catch (requestError) {
      setPosts([]);
      setActiveSubreddit('');
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'Unable to fetch subreddit data.',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen">
      <Header />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="mb-8">
          <div className="mb-3 inline-flex items-center rounded-full border border-orange-500/20 bg-orange-500/5 px-3 py-1 text-xs font-medium text-orange-300">
            Reddit sentiment dashboard
          </div>
          <h2 className="max-w-3xl text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
            What&apos;s the <span className="text-orange-400">vibe</span> on Reddit?
          </h2>
          <p className="mt-4 max-w-2xl text-sm leading-6 text-zinc-500 sm:text-base">
            Analyze the latest hot posts from any subreddit and discover whether the community
            conversation is positive, neutral, or negative.
          </p>
        </div>

        <SearchBox
          value={subreddit}
          onChange={setSubreddit}
          onSearch={analyzeSubreddit}
          loading={loading}
        />

        <div className="mt-8">
          {loading && (
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[1, 2, 3, 4].map((item) => (
                  <div key={item} className="h-32 animate-pulse rounded-2xl border border-white/10 bg-white/[0.035]" />
                ))}
              </div>
              <div className="h-56 animate-pulse rounded-3xl border border-white/10 bg-white/[0.035]" />
            </div>
          )}

          {!loading && error && (
            <div className="rounded-3xl border border-red-500/20 bg-red-500/5 p-8 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-red-500/10 text-xl">!</div>
              <h3 className="mt-4 font-semibold text-white">Something went wrong</h3>
              <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-zinc-500">{error}</p>
              <button
                onClick={analyzeSubreddit}
                className="mt-5 rounded-xl bg-white/10 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-white/15"
              >
                Try again
              </button>
            </div>
          )}

          {!loading && !error && !activeSubreddit && (
            <div className="rounded-3xl border border-dashed border-white/10 bg-white/[0.02] px-6 py-16 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-500/10 text-2xl text-orange-400">✦</div>
              <h2 className="mt-5 text-xl font-semibold text-white">Ready to check the vibe?</h2>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-zinc-500">
                Enter a subreddit above and we&apos;ll analyze the titles of its 50 hottest posts.
              </p>
            </div>
          )}

          {!loading && !error && activeSubreddit && posts.length > 0 && (
            <Dashboard posts={posts} subreddit={activeSubreddit} />
          )}

          {!loading && !error && activeSubreddit && posts.length === 0 && (
            <div className="rounded-3xl border border-white/10 bg-white/[0.025] p-10 text-center text-sm text-zinc-500">
              No hot posts were returned for this subreddit.
            </div>
          )}
        </div>
      </main>

      <footer className="border-t border-white/5 py-8">
        <div className="mx-auto max-w-7xl px-4 text-center text-xs text-zinc-600 sm:px-6 lg:px-8">
          The Subreddit Vibe Check · Built with React + Devvit · Data provided by Reddit
        </div>
      </footer>
    </div>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
