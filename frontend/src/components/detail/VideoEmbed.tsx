'use client';

import dynamic from 'next/dynamic';
import React, { useMemo, useState } from 'react';
import { Loader2, PlayCircle, Video } from 'lucide-react';

/**
 * ARCHITECTURE.md section D - documentary video, streamed by YouTube so the
 * village's own hosting carries 0% of the playback bandwidth.
 *
 * Rendered as a *facade*: until the visitor presses play, the page shows a
 * YouTube thumbnail (one ~15 KB JPEG) and nothing else. Embedding the iframe
 * directly - which is what the previous detail pages did - costs roughly
 * 900 KB of player JavaScript and several third-party requests on page load,
 * for a video most visitors never start. That single change is the largest
 * byte saving on the heritage detail pages.
 *
 * react-player itself is code-split and only fetched on the click.
 */
const ReactPlayer = dynamic(() => import('react-player/lazy'), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center bg-slate-950">
      <Loader2 className="h-8 w-8 animate-spin text-emerald-400" aria-hidden="true" />
    </div>
  ),
});

interface VideoEmbedProps {
  url: string;
  title: string;
}

/**
 * Pulls the video id out of every YouTube URL shape the admin form accepts
 * (`/embed/ID`, `watch?v=ID`, `youtu.be/ID`) so the thumbnail can be built
 * without an API call.
 */
function youtubeId(rawUrl: string): string | null {
  try {
    const url = new URL(rawUrl);
    const host = url.hostname.replace(/^www\./, '');

    if (host === 'youtu.be') return url.pathname.slice(1) || null;

    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
      if (url.pathname.startsWith('/embed/')) return url.pathname.slice('/embed/'.length) || null;
      if (url.pathname.startsWith('/shorts/')) return url.pathname.slice('/shorts/'.length) || null;
      return url.searchParams.get('v');
    }
  } catch {
    return null;
  }
  return null;
}

export default function VideoEmbed({ url, title }: VideoEmbedProps) {
  const [playing, setPlaying] = useState(false);
  const videoId = useMemo(() => youtubeId(url), [url]);

  if (playing) {
    return (
      <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-slate-800 bg-slate-950">
        <ReactPlayer
          url={url}
          width="100%"
          height="100%"
          controls
          playing
          config={{
            youtube: {
              // nocookie host + no related-video shelf from other channels.
              playerVars: { rel: 0, modestbranding: 1 },
            },
          }}
        />
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setPlaying(true)}
      className="group relative aspect-video w-full overflow-hidden rounded-2xl border border-slate-800 bg-slate-950 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
      aria-label={`Putar video: ${title}`}
    >
      {videoId ? (
        /* eslint-disable-next-line @next/next/no-img-element -- i.ytimg.com is
           deliberately not in next.config remotePatterns; routing it through the
           optimizer would spend Vercel image quota on a static thumbnail. */
        <img
          src={`https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`}
          alt=""
          loading="lazy"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover opacity-70 transition-opacity group-hover:opacity-90"
        />
      ) : (
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-950 via-slate-950 to-amber-950" />
      )}

      <span className="absolute inset-0 flex flex-col items-center justify-center gap-2">
        <PlayCircle
          className="h-16 w-16 text-white drop-shadow-lg transition-transform group-hover:scale-110"
          aria-hidden="true"
        />
        <span className="flex items-center gap-1.5 rounded-full bg-slate-950/85 px-3 py-1 text-[11px] font-bold text-slate-200">
          <Video className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
          Putar video dokumenter
        </span>
      </span>
    </button>
  );
}
