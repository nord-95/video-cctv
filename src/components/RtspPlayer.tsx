"use client";

import React, { useState, useEffect } from "react";
import Video from "next-video";

interface RtspPlayerProps {
  name: string;
  rtspUrl: string;
}

/**
 * Converts RTSP URL to browser-compatible format (HLS)
 * If the URL is already HLS/DASH/HTTP, returns it as-is
 */
function getDirectHlsUrl(rtspUrl: string, mediaServerUrl: string = "http://localhost:8080"): string {
  try {
    const url = new URL(rtspUrl);
    // Create a unique stream ID from the RTSP URL
    const streamId = encodeURIComponent(
      `${url.hostname}_${url.port || 554}_${url.pathname.replace(/\//g, '_')}${url.search.replace(/[?&=]/g, '_')}`
    );
    return `${mediaServerUrl}/hls/${streamId}/index.m3u8`;
  } catch {
    return rtspUrl;
  }
}

export function RtspPlayer({ name, rtspUrl }: RtspPlayerProps) {
  const [playableUrl, setPlayableUrl] = useState<string>(rtspUrl);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // If already a browser-compatible URL, use it directly
    if (
      rtspUrl.startsWith("http://") ||
      rtspUrl.startsWith("https://") ||
      rtspUrl.endsWith(".m3u8") ||
      rtspUrl.endsWith(".mpd")
    ) {
      setPlayableUrl(rtspUrl);
      setLoading(false);
      return;
    }

    // If RTSP URL, convert it via API
    if (rtspUrl.startsWith("rtsp://")) {
      setLoading(true);
      setError(null);
      
      // Get converted URL from API
      fetch(`/api/stream?rtsp=${encodeURIComponent(rtspUrl)}`)
        .then(async (res) => {
          if (!res.ok) {
            const errorData = await res.json().catch(() => ({ error: "Failed to convert stream" }));
            throw new Error(errorData.error || `HTTP ${res.status}`);
          }
          return res.json();
        })
        .then((data) => {
          if (data.error) {
            throw new Error(data.error);
          }
          
          if (data.hlsUrl) {
            setPlayableUrl(data.hlsUrl);
            // Clear error if we got a valid URL
            setError(null);
          } else if (data.setupRequired) {
            const instructions = data.setupInstructions 
              ? data.setupInstructions.join('\n')
              : "Transcoding service not configured. See NO_TRANSCODER_OPTIONS.md for setup options.";
            throw new Error(instructions);
          } else {
            throw new Error("No HLS URL returned from conversion service");
          }
          setLoading(false);
        })
        .catch((err) => {
          console.error("Error converting RTSP stream:", err);
          // Don't set a fallback URL - show error instead
          setError(
            `Stream conversion failed: ${err.message}. ` +
            `Ensure MediaMTX is running and configured with stream name "${rtspUrl.includes('channel=4') ? 'cam4' : 'stream'}"`
          );
          setLoading(false);
          // Don't try to play invalid URL
          setPlayableUrl("");
        });
    } else {
      // Unknown format, show error
      setError(`Unsupported URL format: ${rtspUrl.substring(0, 50)}...`);
      setPlayableUrl("");
    }
  }, [rtspUrl]);

  const isRtsp = rtspUrl.startsWith("rtsp://");
  const isHls = playableUrl.endsWith(".m3u8") || playableUrl.includes("/hls/");

  return (
    <div className="rounded-xl border bg-white/5 p-4 shadow-sm">
      <div className="mb-2 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
          {name}
        </h3>
        <span className="rounded bg-zinc-100 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
          {isRtsp ? (isHls ? "HLS Stream" : "Converting...") : "Live Stream"}
        </span>
      </div>
      <div className="aspect-video w-full overflow-hidden rounded-lg bg-black">
        {loading ? (
          <div className="flex h-full items-center justify-center text-sm text-zinc-400">
            Converting stream...
          </div>
        ) : error ? (
          <div className="flex h-full flex-col items-center justify-center p-4 text-center text-xs text-zinc-400">
            <p className="text-red-400">{error}</p>
            <p className="mt-2">RTSP: {rtspUrl}</p>
          </div>
        ) : playableUrl ? (
          <Video
            src={playableUrl}
            className="h-full w-full"
            controls
            autoPlay
            muted
            playsInline
            crossOrigin="anonymous"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-zinc-400">
            No stream URL available
          </div>
        )}
      </div>
      <p className="mt-2 truncate text-xs text-zinc-500 dark:text-zinc-400">
        Source: {rtspUrl}
      </p>
      {isRtsp && playableUrl !== rtspUrl && (
        <p className="mt-1 truncate text-[10px] text-zinc-600 dark:text-zinc-500">
          Playing via: {playableUrl}
        </p>
      )}
    </div>
  );
}


