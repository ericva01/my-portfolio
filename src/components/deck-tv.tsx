"use client";

import { useEffect, useRef } from "react";
import { loadYouTubeAPI, type YouTubePlayer } from "./youtube-api";

/* A little retro TV that pops up beside the turntable to play a YouTube song.
   YouTube's terms require the player to stay visible (at least 200×200) while it plays. */

type Props = {
  videoId: string;
  title: string;
  playing: boolean;
  left: number;
  onPlayingChange: (playing: boolean) => void;
  onEnded: () => void;
  onError: () => void;
  onClose: () => void;
};

export function DeckTv({ videoId, title, playing, left, onPlayingChange, onEnded, onError, onClose }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const player = useRef<YouTubePlayer | null>(null);
  const wantPlaying = useRef(playing);
  const handlers = useRef({ onPlayingChange, onEnded, onError });

  useEffect(() => { handlers.current = { onPlayingChange, onEnded, onError }; });

  // Build the player once per video.
  useEffect(() => {
    const container = host.current;
    if (!container) return;
    let disposed = false;
    let instance: YouTubePlayer | null = null;
    const iframe = document.createElement("iframe");
    iframe.title = `${title} - YouTube video player`;
    iframe.src = `https://www.youtube.com/embed/${videoId}?enablejsapi=1&autoplay=0&controls=1&playsinline=1&rel=0&origin=${encodeURIComponent(window.location.origin)}`;
    iframe.allow = "autoplay; encrypted-media; picture-in-picture";
    iframe.referrerPolicy = "strict-origin-when-cross-origin";
    container.appendChild(iframe);
    const timeout = window.setTimeout(() => { if (!disposed && !player.current) handlers.current.onError(); }, 20000);

    void loadYouTubeAPI().then((api) => {
      if (disposed) return;
      instance = new api.Player(iframe, { events: {
        onReady: (event) => {
          if (disposed) return;
          window.clearTimeout(timeout);
          player.current = event.target;
          event.target.setVolume(80);
          if (wantPlaying.current) event.target.playVideo();
        },
        onStateChange: (event) => {
          if (disposed) return;
          if (event.data === 1) handlers.current.onPlayingChange(true);
          else if (event.data === 2) handlers.current.onPlayingChange(false);
          else if (event.data === 0) handlers.current.onEnded();
        },
        onError: () => { window.clearTimeout(timeout); if (!disposed) handlers.current.onError(); },
        onAutoplayBlocked: () => { if (!disposed) handlers.current.onPlayingChange(false); },
      } });
    }).catch(() => { window.clearTimeout(timeout); if (!disposed) handlers.current.onError(); });

    return () => {
      disposed = true;
      window.clearTimeout(timeout);
      try { instance?.stopVideo(); } catch { /* not ready */ }
      try { instance?.destroy(); } catch { /* already removed */ }
      container.replaceChildren();
      player.current = null;
    };
  }, [videoId, title]);

  // Follow the deck's play/pause buttons.
  useEffect(() => {
    wantPlaying.current = playing;
    const p = player.current;
    if (!p) return;
    try { if (playing) p.playVideo(); else p.pauseVideo(); } catch { /* player not ready */ }
  }, [playing]);

  return (
    <div className="deck-tv" style={{ left }} role="region" aria-label={`Now playing on the turntable: ${title}`}>
      <div className="deck-tv-top">
        <span className={`deck-tv-light ${playing ? "on" : ""}`} aria-hidden="true" />
        <span className="deck-tv-title">{title}</span>
        <button type="button" className="deck-tv-close" onClick={onClose} aria-label="Close the song player" title="Close">
          <svg viewBox="0 0 5 5" shapeRendering="crispEdges" aria-hidden="true"><path d="M0 0h1v1h1v1h1V1h1V0h1v1H4v1H3v1h1v1h1v1H4V4H3V3H2v1H1v1H0V4h1V3h1V2H1V1H0z" fill="currentColor" /></svg>
        </button>
      </div>
      <div ref={host} className="deck-tv-screen" />
      <div className="deck-tv-legs" aria-hidden="true"><i /><i /></div>
    </div>
  );
}
