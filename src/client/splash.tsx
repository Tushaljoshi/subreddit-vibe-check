import './index.css';

import { requestExpandedMode, context } from '@devvit/web/client';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

const Splash = () => (
  <div className="flex min-h-screen flex-col items-center justify-center bg-[#09090b] px-6 text-center text-white">
    <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-3xl bg-orange-500/15 text-3xl text-orange-400 ring-1 ring-orange-400/20">
      ✦
    </div>
    <p className="mb-2 text-xs font-medium uppercase tracking-[0.2em] text-orange-300">
      Reddit sentiment dashboard
    </p>
    <h1 className="text-3xl font-bold">The Subreddit Vibe Check</h1>
    <p className="mt-3 max-w-md text-sm leading-6 text-zinc-500">
      Analyze the 50 hottest posts from a subreddit and discover the community&apos;s current vibe.
    </p>
    <button
      className="mt-7 rounded-xl bg-orange-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-orange-400"
      onClick={(event) => requestExpandedMode(event.nativeEvent, 'game')}
    >
      Start vibe check
    </button>
    <p className="mt-5 text-xs text-zinc-700">
      Signed in as {context.username ?? 'Reddit user'}
    </p>
  </div>
);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Splash />
  </StrictMode>,
);
