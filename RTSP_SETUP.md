# RTSP Stream Setup Guide

This guide explains how to set up RTSP stream conversion for browser playback.

## Problem

Browsers cannot play RTSP streams directly. RTSP streams must be converted to browser-compatible formats like:
- **HLS** (.m3u8) - Recommended for most cases
- **DASH** (.mpd)
- **WebRTC** - For real-time low-latency streaming

## Solution Options

### Option 1: MediaMTX (Recommended)

MediaMTX (formerly rtsp-simple-server) is a simple, efficient media server that converts RTSP to HLS.

#### Installation

```bash
# Using Docker (recommended)
docker run -d \
  -p 8080:8080 \
  -p 8554:8554 \
  -p 1935:1935 \
  -e RTSP_PROTOCOLS=tcp \
  bluenviron/mediamtx:latest

# Or download binary from: https://github.com/bluenviron/mediamtx/releases
```

#### Configuration

1. MediaMTX will automatically convert RTSP streams to HLS
2. Streams will be available at: `http://localhost:8080/hls/{stream_name}/index.m3u8`

#### Environment Variable

Add to your `.env.local`:

```env
NEXT_PUBLIC_MEDIA_SERVER_URL=http://localhost:8080
# Or if running on a different server:
# NEXT_PUBLIC_MEDIA_SERVER_URL=http://your-media-server:8080
```

#### Using with Your RTSP Stream

1. Start MediaMTX
2. Publish your RTSP stream to MediaMTX (if using as relay) OR
3. Configure MediaMTX to pull from your RTSP source

Example MediaMTX config (`mediamtx.yml`):

```yaml
paths:
  cam4:
    source: rtsp://homekit:homekit60@secureview.go.ro:554/cam/realmonitor?channel=4&subtype=0
    sourceOnDemand: yes
```

Then access via: `http://localhost:8080/hls/cam4/index.m3u8`

### Option 2: FFmpeg + HLS.js

For a custom solution, you can use FFmpeg to convert RTSP to HLS:

```bash
ffmpeg -i "rtsp://homekit:homekit60@secureview.go.ro:554/cam/realmonitor?channel=4&subtype=0" \
  -c:v copy \
  -c:a copy \
  -f hls \
  -hls_time 2 \
  -hls_list_size 3 \
  -hls_flags delete_segments \
  /path/to/output/stream.m3u8
```

### Option 3: Cloud Services

- **Mux** - Professional video infrastructure
- **Cloudflare Stream** - CDN-based streaming
- **AWS MediaLive** - Enterprise solution

## Quick Start with Docker

1. **Copy the example config:**
   ```bash
   cp mediamtx.yml.example mediamtx.yml
   ```

2. **Edit `mediamtx.yml`** and add your RTSP stream:
   ```yaml
   paths:
     cam4:
       source: rtsp://homekit:homekit60@secureview.go.ro:554/cam/realmonitor?channel=4&subtype=0
       sourceOnDemand: yes
   ```

3. **Start MediaMTX:**
   ```bash
   docker-compose up -d
   ```

4. **Update your stream URL in Firestore:**
   - Instead of the RTSP URL, use: `http://localhost:8080/hls/cam4/index.m3u8`
   - Or keep RTSP URL and the component will try to auto-convert

## Current Implementation

The `RtspPlayer` component automatically:
1. Detects RTSP URLs
2. Converts them to HLS URLs via the API route
3. Falls back to direct conversion if API is unavailable

**Note:** For best results, configure MediaMTX with named streams and use the HLS URL directly in your Firestore `rtspUrl` field.

## Testing

1. Start your media server (MediaMTX)
2. Add your RTSP stream URL in the admin panel
3. The component will automatically convert and play the stream

## Troubleshooting

### Stream not playing

1. **Check media server is running**: `curl http://localhost:8080/hls/cam4/index.m3u8`
2. **Check RTSP stream is accessible**: Test with VLC player
3. **Check CORS**: Ensure media server allows requests from your domain
4. **Check browser console**: Look for CORS or network errors

### CORS Issues

If you see CORS errors, configure your media server to allow your domain:

For MediaMTX, add to `mediamtx.yml`:
```yaml
hlsAllowOrigin: "*"  # Or specific domain
```

### Latency

- HLS has ~10-30 second latency (depending on segment size)
- For lower latency, consider WebRTC (requires more setup)

## Security Notes

- Never expose RTSP credentials in client-side code
- Use environment variables for sensitive URLs
- Consider using a proxy/API route to hide RTSP URLs from clients
- Implement authentication for your media server

