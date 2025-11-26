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
  try {
    const searchParams = request.nextUrl.searchParams;
    const rtspUrl = searchParams.get("rtsp");

    if (!rtspUrl) {
      return NextResponse.json(
        { error: "RTSP URL is required" },
        { status: 400 }
      );
    }

    // If already a browser-compatible URL, return as-is
    if (
      rtspUrl.startsWith("http://") ||
      rtspUrl.startsWith("https://") ||
      rtspUrl.endsWith(".m3u8") ||
      rtspUrl.endsWith(".mpd")
    ) {
      return NextResponse.json({
        rtspUrl,
        hlsUrl: rtspUrl,
        isDirect: true,
      });
    }

    // Only process RTSP URLs
    if (!rtspUrl.startsWith("rtsp://")) {
      return NextResponse.json(
        { error: "URL must be an RTSP stream" },
        { status: 400 }
      );
    }

    // Extract stream identifier from RTSP URL
    const url = new URL(rtspUrl);
    
    // Create a stream name based on the RTSP URL
    // MediaMTX uses path names, so we'll create a predictable name
    // Format: hostname_channel (e.g., secureview_go_ro_cam4)
    const pathParts = url.pathname.split('/').filter(Boolean);
    const channelMatch = url.searchParams.get('channel');
    const streamName = channelMatch 
      ? `cam${channelMatch}` 
      : pathParts[pathParts.length - 1] || 'stream';
    
    // Create a unique stream ID from the RTSP URL
    // Simple encoding that works in all environments
    const streamId = encodeURIComponent(rtspUrl)
      .replace(/[^a-zA-Z0-9]/g, '_')
      .substring(0, 100);

    // Use MediaMTX server URL
    const mediaServerUrl = process.env.MEDIA_SERVER_URL || process.env.NEXT_PUBLIC_MEDIA_SERVER_URL || "http://localhost:8080";
    
    // MediaMTX HLS URL format: /hls/{path_name}/index.m3u8
    // If you've pre-configured the stream in mediamtx.yml, use the configured name
    // Otherwise, use the generated streamId
    const hlsUrl = `${mediaServerUrl}/hls/${streamName}/index.m3u8`;

    return NextResponse.json({
      rtspUrl,
      hlsUrl,
      streamName,
      streamId,
      mediaServerUrl,
      note: "Ensure MediaMTX is configured with this stream name, or use the streamId for dynamic streams",
    });
  } catch (error: any) {
    console.error("Error processing RTSP URL:", error);
    return NextResponse.json(
      { 
        error: "Invalid RTSP URL format",
        details: error.message 
      },
      { status: 400 }
    );
  }
}

