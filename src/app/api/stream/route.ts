import { NextRequest, NextResponse } from "next/server";

/**
 * API route to convert RTSP URLs to browser-compatible formats
 * 
 * This route can be used with a media server like MediaMTX (formerly rtsp-simple-server)
 * that converts RTSP streams to HLS.
 * 
 * Usage:
 * - If you have MediaMTX running: /api/stream?rtsp=rtsp://...
 * - Returns the HLS URL for the converted stream
 */

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const rtspUrl = searchParams.get("rtsp");

  if (!rtspUrl) {
    return NextResponse.json(
      { error: "RTSP URL is required" },
      { status: 400 }
    );
  }

  // Option 1: If you have MediaMTX or similar service running
  // Convert RTSP URL to HLS URL
  // Example: rtsp://user:pass@host:port/path -> http://media-server:8080/hls/stream.m3u8
  
  try {
    // Extract stream identifier from RTSP URL
    const url = new URL(rtspUrl);
    const streamId = encodeURIComponent(
      `${url.username}@${url.hostname}:${url.port}${url.pathname}${url.search}`
    );

    // Option 1: Use MediaMTX (recommended)
    // Replace with your MediaMTX server URL
    // Set MEDIA_SERVER_URL in .env.local (server-side only, not NEXT_PUBLIC_)
    const mediaServerUrl = process.env.MEDIA_SERVER_URL || process.env.NEXT_PUBLIC_MEDIA_SERVER_URL || "http://localhost:8080";
    
    // Create a safe stream identifier from RTSP URL
    const safeStreamId = streamId.replace(/[^a-zA-Z0-9_-]/g, '_').substring(0, 100);
    const hlsUrl = `${mediaServerUrl}/hls/${safeStreamId}/index.m3u8`;

    // Option 2: Use a proxy service
    // const proxyUrl = process.env.RTSP_PROXY_URL;
    // const hlsUrl = `${proxyUrl}/stream/${streamId}.m3u8`;

    return NextResponse.json({
      rtspUrl,
      hlsUrl,
      streamId,
      // Fallback: return the original URL if conversion service is not available
      // The component will handle this gracefully
    });
  } catch (error) {
    console.error("Error processing RTSP URL:", error);
    return NextResponse.json(
      { error: "Invalid RTSP URL format" },
      { status: 400 }
    );
  }
}

