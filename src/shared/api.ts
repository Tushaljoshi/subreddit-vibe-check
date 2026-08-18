export type RedditPost = {
  id: string;
  title: string;
  author: string;
  score: number;
  comments: number;
  createdUtc: number;
  permalink: string;
  url: string;
  domain: string;
  thumbnail: string | null;
};

export type HotPostsResponse = {
  success: true;
  subreddit: string;
  count: number;
  posts: RedditPost[];
};

export type ApiErrorResponse = {
  success: false;
  message: string;
};

export type SubredditResponse = HotPostsResponse | ApiErrorResponse;

export type InitResponse = {
  type: 'init';
  postId: string;
  count: number;
  username: string;
};

export type IncrementResponse = {
  type: 'increment';
  postId: string;
  count: number;
};

export type DecrementResponse = {
  type: 'decrement';
  postId: string;
  count: number;
};
