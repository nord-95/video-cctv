import { NextRequest, NextResponse } from "next/server";

/**
 * API route to transcode RTSP streams to HLS
 * 
 * This route handles RTSP to HLS conversion.
 * 
 * For Vercel deployment: Use a cloud transcoding service or self-hosted transcoder
 * For self-hosted: Can use FFmpeg directly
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

    // Only process RTSP URLs
    if (!rtspUrl.startsWith("rtsp://")) {
      return NextResponse.json(
        { error: "URL must be an RTSP stream" },
        { status: 400 }
      );
    }

    // Extract stream identifier
    const url = new URL(rtspUrl);
    const channelMatch = url.searchParams.get('channel');
    const streamName = channelMatch ? `cam${channelMatch}` : 'stream';
    
    // For Vercel/serverless: Use a transcoding service
    // Option 1: Use a cloud RTSP-to-HLS service
    const transcodingServiceUrl = process.env.RTSP_TRANSCODING_SERVICE_URL;
    
    if (transcodingServiceUrl) {
      // Proxy to your transcoding service
      const hlsUrl = `${transcodingServiceUrl}/hls/${streamName}/index.m3u8?source=${encodeURIComponent(rtspUrl)}`;
      return NextResponse.json({
        rtspUrl,
        hlsUrl,
        streamName,
        method: "cloud_service",
      });
    }

    // Option 2: Use self-hosted transcoder (for self-hosted deployments)
    // This would require FFmpeg and a persistent server
    const selfHostedTranscoderUrl = process.env.SELF_HOSTED_TRANSCODER_URL;
    
    if (selfHostedTranscoderUrl) {
      const hlsUrl = `${selfHostedTranscoderUrl}/hls/${streamName}/index.m3u8`;
      return NextResponse.json({
        rtspUrl,
        hlsUrl,
        streamName,
        method: "self_hosted",
        note: "Ensure transcoder is configured with this RTSP source",
      });
    }

    // Option 3: Use WebRTC (better for serverless, lower latency)
    // This requires a WebRTC signaling server
    const webrtcSignalingUrl = process.env.WEBRTC_SIGNALING_URL;
    
    if (webrtcSignalingUrl) {
      return NextResponse.json({
        rtspUrl,
        webrtcUrl: `${webrtcSignalingUrl}/webrtc/${streamName}`,
        streamName,
        method: "webrtc",
        note: "Use WebRTC for real-time streaming",
      });
    }

    // Fallback: Return error with setup instructions
    return NextResponse.json(
      {
        error: "No transcoding service configured",
        rtspUrl,
        streamName,
        setupOptions: {
          cloudService: "Set RTSP_TRANSCODING_SERVICE_URL environment variable",
          selfHosted: "Set SELF_HOSTED_TRANSCODER_URL to your MediaMTX/FFmpeg server",
          webrtc: "Set WEBRTC_SIGNALING_URL for WebRTC streaming",
        },
      },
      { status: 503 }
    );
  } catch (error: any) {
    console.error("Error processing RTSP URL:", error);
    return NextResponse.json(
      {
        error: "Invalid RTSP URL format",
        details: error.message,
      },
      { status: 400 }
    );
  }
}

