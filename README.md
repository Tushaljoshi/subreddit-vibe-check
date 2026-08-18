# The Subreddit Vibe Check

A Reddit Devvit web application for analyzing the vibe of a subreddit's 50 hottest posts.

## Assignment functionality

- Enter or select a subreddit.
- Fetch up to 50 Hot posts using Devvit's Reddit API.
- Analyze post titles client-side with the `sentiment` npm library.
- Classify each title as Positive, Neutral, or Negative.
- Show positive/neutral/negative percentages and an overall vibe.
- Filter and sort analyzed posts.
- Show Reddit score, comments, author, domain, timestamp, and a link to the original post.
- Include loading, empty, and error states.
- Responsive dashboard UI.

## Architecture

```text
React client
   |
   | GET /api/reddit/:subreddit/hot
   v
Hono server route
   |
   | reddit.getHotPosts(...)
   v
Reddit API
   |
   | 50 Hot posts
   v
React client
   |
   | sentiment.analyze(title)
   v
Vibe dashboard
```

The Reddit request is deliberately made server-side. The original browser-only `www.reddit.com/r/<subreddit>/hot.json` request was rejected with HTTP 403/CORS behavior, so the app uses the Reddit API client provided by Devvit instead of a CORS proxy.

## Local development

Requirements:

- Node.js 22+ (use the version required by the generated Devvit project)
- A Reddit account connected to Reddit Developer Platform
- Devvit CLI

Install dependencies:

```bash
npm install
```

Log in:

```bash
npm run login
```

Start the Reddit playtest:

```bash
npm run dev
```

The CLI prints the playtest URL.

## Build and deploy

```bash
npm run build
npm run test:types
npm run lint
npm run deploy
```

For publication/review:

```bash
npm run launch
```

## Project structure

```text
src/
├── client/
│   ├── game.tsx          # Main dashboard
│   ├── splash.tsx        # Inline entry screen
│   ├── game.html
│   ├── splash.html
│   ├── index.css
│   └── sentiment.d.ts
│
├── server/
│   ├── index.ts
│   └── routes/
│       └── api.ts        # Reddit Hot posts endpoint
│
└── shared/
    └── api.ts            # Shared response types
```

## Sentiment classification

The assignment asks for simple sentiment analysis of titles. The client uses the `sentiment` package:

```text
score > 0  -> Positive
score = 0  -> Neutral
score < 0  -> Negative
```

The overall vibe is based on the average sentiment score:

```text
average > 0.5   -> Positive
average < -0.5  -> Negative
otherwise       -> Neutral
```

## Notes

The Devvit server uses `reddit.getHotPosts({ subredditName, limit: 50, pageSize: 50 })`, so the application does not expose Reddit credentials in the browser and does not depend on a public CORS proxy.
