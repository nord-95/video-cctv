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

    // Try transcoding service first
    const transcodingServiceUrl = process.env.RTSP_TRANSCODING_SERVICE_URL;
    const selfHostedUrl = process.env.SELF_HOSTED_TRANSCODER_URL;
    const mediaServerUrl = process.env.MEDIA_SERVER_URL || process.env.NEXT_PUBLIC_MEDIA_SERVER_URL;

    // Priority: transcoding service > self-hosted > media server
    let hlsUrl: string | null = null;
    let method: string;
    let setupRequired = true;
    let setupInstructions: string[] = [];

    if (transcodingServiceUrl) {
      hlsUrl = `${transcodingServiceUrl}/hls/${streamName}/index.m3u8?source=${encodeURIComponent(rtspUrl)}`;
      method = "cloud_transcoding_service";
      setupRequired = false;
    } else if (selfHostedUrl) {
      hlsUrl = `${selfHostedUrl}/hls/${streamName}/index.m3u8`;
      method = "self_hosted_transcoder";
      setupRequired = false;
    } else if (mediaServerUrl) {
      hlsUrl = `${mediaServerUrl}/hls/${streamName}/index.m3u8`;
      method = "media_server";
      setupRequired = false;
    } else {
      // No transcoder configured - provide helpful instructions
      method = "not_configured";
      setupInstructions = [
        "Option 1 (Free): Use a cloud transcoding service like api.video (5 hours/month free)",
        "Option 2 (Cheap): Host MediaMTX on a $5/month VPS (DigitalOcean, Linode, etc.)",
        "Option 3 (Free Trial): Use Cloudflare Stream (100 minutes/month free)",
        "",
        "Set one of these environment variables in Vercel:",
        "- RTSP_TRANSCODING_SERVICE_URL (for cloud service)",
        "- SELF_HOSTED_TRANSCODER_URL (for VPS-hosted MediaMTX)",
        "- MEDIA_SERVER_URL (for MediaMTX server)",
        "",
        "See NO_TRANSCODER_OPTIONS.md for detailed setup instructions.",
      ];
    }

    return NextResponse.json({
      rtspUrl,
      hlsUrl,
      streamName,
      streamId,
      method,
      setupRequired,
      setupInstructions: setupInstructions.length > 0 ? setupInstructions : undefined,
      note: setupRequired
        ? "No transcoding service configured. RTSP streams cannot be played directly in browsers. See setup instructions."
        : transcodingServiceUrl
        ? "Using cloud transcoding service"
        : selfHostedUrl
        ? "Using self-hosted transcoder"
        : "Using media server (MediaMTX)",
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

