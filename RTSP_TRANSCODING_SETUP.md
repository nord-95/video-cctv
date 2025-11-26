# RTSP Transcoding Setup Guide

This guide explains how to set up RTSP to HLS conversion **within your web app** without needing a separate media server.

## The Challenge

- Browsers cannot play RTSP streams directly
- RTSP must be converted to HLS/WebRTC for browser playback
- Vercel serverless functions have time limits (10-60 seconds)
- Long-running transcoding processes need persistent servers

## Solution Options

### Option 1: Cloud Transcoding Service (Recommended for Vercel)

Use a cloud service that converts RTSP to HLS on-demand.

#### Services Available:

1. **api.video** - Professional video API
   - Free tier available
   - RTSP to HLS conversion
   - CDN delivery

2. **Cloudflare Stream** - CDN-based streaming
   - Pay-per-use pricing
   - Automatic transcoding

3. **Mux** - Video infrastructure
   - Professional grade
   - RTSP support via webhooks

#### Setup with api.video:

1. Sign up at [api.video](https://api.video)
2. Get your API key
3. Set environment variable in Vercel:
   ```
   RTSP_TRANSCODING_SERVICE_URL=https://your-api-video-instance.com
   API_VIDEO_KEY=your-api-key
   ```

### Option 2: Self-Hosted Transcoder (For Self-Hosted Deployments)

If you're self-hosting your Next.js app (not Vercel), you can use FFmpeg directly.

#### Using MediaMTX (Easiest)

1. **Deploy MediaMTX** alongside your app:
   ```bash
   docker run -d \
     -p 8080:8080 \
     -p 8554:8554 \
     --name mediamtx \
     bluenviron/mediamtx:latest
   ```

2. **Configure MediaMTX** to pull your RTSP stream:
   ```yaml
   # mediamtx.yml
   paths:
     cam4:
       source: rtsp://homekit:homekit60@secureview.go.ro:554/cam/realmonitor?channel=4&subtype=0
       sourceOnDemand: yes
   ```

3. **Set environment variable**:
   ```
   SELF_HOSTED_TRANSCODER_URL=http://localhost:8080
   ```

4. **Access HLS stream**:
   ```
   http://localhost:8080/hls/cam4/index.m3u8
   ```

#### Using FFmpeg Directly (Advanced)

For more control, use FFmpeg in a Node.js process:

```bash
npm install fluent-ffmpeg @ffmpeg-installer/ffmpeg
```

Create a transcoding service:

```typescript
// src/lib/transcoder.ts
import ffmpeg from 'fluent-ffmpeg';
import ffmpegInstaller from '@ffmpeg-installer/ffmpeg';

ffmpeg.setFfmpegPath(ffmpegInstaller.path);

export function transcodeRtspToHls(rtspUrl: string, outputPath: string) {
  return new Promise((resolve, reject) => {
    ffmpeg(rtspUrl)
      .outputOptions([
        '-c:v copy',
        '-c:a copy',
        '-f hls',
        '-hls_time 2',
        '-hls_list_size 3',
        '-hls_flags delete_segments',
      ])
      .output(outputPath)
      .on('end', resolve)
      .on('error', reject)
      .run();
  });
}
```

**Note:** This requires a persistent server (not suitable for Vercel serverless).

### Option 3: WebRTC (Best for Real-Time, Low Latency)

WebRTC can work better in serverless environments but requires a signaling server.

#### Setup with Janus Gateway:

1. Deploy Janus Gateway (WebRTC server)
2. Configure RTSP plugin
3. Set environment variable:
   ```
   WEBRTC_SIGNALING_URL=wss://your-janus-server.com
   ```

## Recommended Setup for Vercel

Since Vercel is serverless, use **Option 1 (Cloud Service)**:

1. **Use api.video or similar service**
2. **Set environment variable**:
   ```
   RTSP_TRANSCODING_SERVICE_URL=https://your-service.com
   ```
3. **The API route will automatically use it**

## Recommended Setup for Self-Hosted

Use **Option 2 (MediaMTX)**:

1. **Deploy MediaMTX** with Docker
2. **Configure streams** in `mediamtx.yml`
3. **Set environment variable**:
   ```
   SELF_HOSTED_TRANSCODER_URL=http://your-server:8080
   ```

## How It Works

1. User adds RTSP URL: `rtsp://homekit:homekit60@secureview.go.ro:554/cam/realmonitor?channel=4&subtype=0`
2. Component calls `/api/stream?rtsp=...`
3. API route:
   - Checks for `RTSP_TRANSCODING_SERVICE_URL` (cloud service)
   - Falls back to `SELF_HOSTED_TRANSCODER_URL` (self-hosted)
   - Falls back to `MEDIA_SERVER_URL` (MediaMTX)
4. Returns HLS URL: `http://transcoder/hls/cam4/index.m3u8`
5. Component plays HLS stream in browser

## Environment Variables

Add to Vercel or `.env.local`:

```env
# Option 1: Cloud transcoding service
RTSP_TRANSCODING_SERVICE_URL=https://your-service.com

# Option 2: Self-hosted transcoder (MediaMTX/FFmpeg)
SELF_HOSTED_TRANSCODER_URL=http://localhost:8080

# Option 3: Media server (MediaMTX)
MEDIA_SERVER_URL=http://localhost:8080
NEXT_PUBLIC_MEDIA_SERVER_URL=http://localhost:8080
```

## Quick Start (Self-Hosted)

1. **Start MediaMTX**:
   ```bash
   docker-compose up -d
   ```

2. **Configure stream** in `mediamtx.yml`:
   ```yaml
   paths:
     cam4:
       source: rtsp://homekit:homekit60@secureview.go.ro:554/cam/realmonitor?channel=4&subtype=0
       sourceOnDemand: yes
   ```

3. **Set environment variable**:
   ```env
   SELF_HOSTED_TRANSCODER_URL=http://localhost:8080
   ```

4. **Add RTSP URL** in your app - it will automatically convert to HLS!

## Testing

1. Add your RTSP URL in the admin panel
2. Check browser console for the HLS URL
3. Verify the stream plays correctly
4. Check transcoder logs if issues occur

## Troubleshooting

### Stream not playing
- Verify transcoder is running: `curl http://localhost:8080/hls/cam4/index.m3u8`
- Check RTSP source is accessible: Test with VLC
- Check transcoder logs for errors

### CORS errors
- Configure CORS in your transcoder
- For MediaMTX: Set `hlsAllowOrigin: "*"` in config

### Timeout errors (Vercel)
- Use cloud transcoding service (not self-hosted)
- Or use WebRTC for lower latency

