import { Hono } from 'hono';
import { reddit } from '@devvit/web/server';
import type { ApiErrorResponse, HotPostsResponse } from '../../shared/api';

export const api = new Hono();

const normalizeSubreddit = (value: string) =>
  value
    .trim()
    .replace(/^r\//i, '')
    .replace(/^\/+|\/+$/g, '');

api.get('/reddit/:subreddit/hot', async (c) => {
  const subreddit = normalizeSubreddit(c.req.param('subreddit'));

  if (!subreddit) {
    return c.json<ApiErrorResponse>(
      {
        success: false,
        message: 'Please enter a subreddit name.',
      },
      400,
    );
  }

  if (!/^[A-Za-z0-9_]+$/.test(subreddit)) {
    return c.json<ApiErrorResponse>(
      {
        success: false,
        message: 'Invalid subreddit name.',
      },
      400,
    );
  }

  try {
    const posts = await reddit
      .getHotPosts({
        subredditName: subreddit,
        limit: 50,
        pageSize: 50,
      })
      .all();

    const normalizedPosts = posts.slice(0, 50).map((post) => {
      const permalink = post.permalink.startsWith('http')
        ? post.permalink
        : `https://www.reddit.com${post.permalink}`;

      return {
        id: String(post.id),
        title: post.title || 'Untitled post',
        author: post.authorName || '[deleted]',
        score: Number(post.score ?? 0),
        comments: Number(post.numberOfComments ?? 0),
        createdUtc: Math.floor(post.createdAt.getTime() / 1000),
        permalink,
        url: post.url || permalink,
        domain: (() => {
          try {
            return new URL(post.url || permalink).hostname.replace(/^www\./, '');
          } catch {
            return '';
          }
        })(),
        thumbnail: post.thumbnail?.url ?? null,
      };
    });

    return c.json<HotPostsResponse>({
      success: true,
      subreddit,
      count: normalizedPosts.length,
      posts: normalizedPosts,
    });
  } catch (error) {
    console.error(`Failed to fetch hot posts for r/${subreddit}`, error);

    const message =
      error instanceof Error ? error.message.toLowerCase() : '';

    if (
      message.includes('not found') ||
      message.includes('does not exist') ||
      message.includes('subreddit')
    ) {
      return c.json<ApiErrorResponse>(
        {
          success: false,
          message: `Unable to find or access r/${subreddit}. Please check the subreddit name.`,
        },
        404,
      );
    }

    return c.json<ApiErrorResponse>(
      {
        success: false,
        message:
          'Reddit could not return the requested posts. Please try again in a moment.',
      },
      502,
    );
  }
});
