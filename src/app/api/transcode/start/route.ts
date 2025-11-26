import { NextRequest, NextResponse } from "next/server";

/**
 * API route to start RTSP transcoding
 * 
 * This creates a transcoding session and returns the HLS URL
 * For use with cloud transcoding services or self-hosted transcoders
 */

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { rtspUrl } = body;

    if (!rtspUrl || !rtspUrl.startsWith("rtsp://")) {
      return NextResponse.json(
        { error: "Valid RTSP URL is required" },
        { status: 400 }
      );
    }

    // Extract stream name from RTSP URL
    const url = new URL(rtspUrl);
    const channelMatch = url.searchParams.get('channel');
    const streamName = channelMatch ? `cam${channelMatch}` : 'stream';

    // Use cloud transcoding service if available
    const transcodingServiceUrl = process.env.RTSP_TRANSCODING_SERVICE_URL;
    
    if (transcodingServiceUrl) {
      // Start transcoding session
      try {
        const response = await fetch(`${transcodingServiceUrl}/api/transcode/start`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ rtspUrl, streamName }),
        });

        if (response.ok) {
          const data = await response.json();
          return NextResponse.json({
            rtspUrl,
            hlsUrl: data.hlsUrl,
            streamName,
            sessionId: data.sessionId,
            method: "cloud_service",
          });
        }
      } catch (err) {
        console.error("Transcoding service error:", err);
      }
    }

    // For self-hosted: Assume transcoder is already running and configured
    const selfHostedUrl = process.env.SELF_HOSTED_TRANSCODER_URL || "http://localhost:8080";
    const hlsUrl = `${selfHostedUrl}/hls/${streamName}/index.m3u8`;

    return NextResponse.json({
      rtspUrl,
      hlsUrl,
      streamName,
      method: "self_hosted",
      note: "Using self-hosted transcoder. Ensure it's configured with this RTSP source.",
    });
  } catch (error: any) {
    console.error("Error starting transcoding:", error);
    return NextResponse.json(
      {
        error: "Failed to start transcoding",
        details: error.message,
      },
      { status: 500 }
    );
  }
}

