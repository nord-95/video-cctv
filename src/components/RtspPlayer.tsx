"use client";

import React from "react";

interface RtspPlayerProps {
  name: string;
  rtspUrl: string;
}

/**
 * NOTE ABOUT RTSP:
 * Browsers cannot play raw RTSP streams directly.
 * To view this stream in the browser you must expose it via a gateway that
 * converts RTSP to HLS/DASH/WebRTC or another browser-compatible protocol.
 *
 * In production, point `rtspUrl` at that gateway URL (e.g. HLS .m3u8) instead of a raw rtsp:// URL.
 */
export function RtspPlayer({ name, rtspUrl }: RtspPlayerProps) {
  return (
    <div className="rounded-xl border bg-white/5 p-4 shadow-sm">
      <div className="mb-2 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
          {name}
        </h3>
        <span className="rounded bg-zinc-100 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
          RTSP via Gateway
        </span>
      </div>
      <div className="aspect-video w-full overflow-hidden rounded-lg bg-black">
        {/* Placeholder video element; expects a browser-playable URL */}
        <video
          className="h-full w-full"
          controls
          autoPlay
          muted
          src={rtspUrl}
        />
      </div>
      <p className="mt-2 truncate text-xs text-zinc-500 dark:text-zinc-400">
        Source: {rtspUrl}
      </p>
    </div>
  );
}


