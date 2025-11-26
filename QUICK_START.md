# Quick Start Guide - RTSP to HLS Conversion

This guide will help you set up RTSP stream conversion in your web app.

## Prerequisites

- Docker and Docker Compose installed
- Your RTSP stream URL (e.g., `rtsp://homekit:homekit60@secureview.go.ro:554/cam/realmonitor?channel=4&subtype=0`)

## Step 1: Configure MediaMTX

1. **Copy the example config**:
   ```bash
   cp mediamtx.yml.example mediamtx.yml
   ```

2. **Edit `mediamtx.yml`** and add your RTSP stream:
   ```yaml
   paths:
     cam4:
       source: rtsp://homekit:homekit60@secureview.go.ro:554/cam/realmonitor?channel=4&subtype=0
       sourceOnDemand: yes
       sourceOnDemandStartTimeout: 10s
       sourceOnDemandCloseAfter: 10s
   ```

   **Important:** The stream name (`cam4`) is extracted from `channel=4` in your RTSP URL.

## Step 2: Start MediaMTX

```bash
docker-compose up -d
```

Verify it's running:
```bash
curl http://localhost:8080/hls/cam4/index.m3u8
```

You should see HLS playlist content.

## Step 3: Configure Your App

### For Local Development

Create `.env.local`:
```env
SELF_HOSTED_TRANSCODER_URL=http://localhost:8080
```

### For Vercel Deployment

1. Go to Vercel Dashboard → Your Project → Settings → Environment Variables
2. Add:
   ```
   SELF_HOSTED_TRANSCODER_URL=http://your-media-server:8080
   ```
   
   **Note:** For Vercel, you'll need to host MediaMTX on a separate server (not localhost).

## Step 4: Add Stream in Your App

1. Log in to your app
2. Go to Admin panel
3. Add a new stream:
   - **Name**: "Camera 4" (or any name)
   - **RTSP URL**: `rtsp://homekit:homekit60@secureview.go.ro:554/cam/realmonitor?channel=4&subtype=0`
4. Save

## Step 5: View Stream

1. Go to Dashboard
2. The stream should automatically convert and play!

## How It Works

1. You add RTSP URL: `rtsp://...?channel=4&subtype=0`
2. App extracts channel number → stream name: `cam4`
3. App calls MediaMTX: `http://localhost:8080/hls/cam4/index.m3u8`
4. MediaMTX converts RTSP to HLS on-demand
5. Browser plays HLS stream

## Troubleshooting

### Stream not playing?

1. **Check MediaMTX is running**:
   ```bash
   docker ps | grep mediamtx
   ```

2. **Check MediaMTX logs**:
   ```bash
   docker logs video-cctv-mediamtx
   ```

3. **Test RTSP source**:
   ```bash
   # Test with VLC
   vlc rtsp://homekit:homekit60@secureview.go.ro:554/cam/realmonitor?channel=4&subtype=0
   ```

4. **Test HLS output**:
   ```bash
   curl http://localhost:8080/hls/cam4/index.m3u8
   ```

5. **Check browser console** for errors

### CORS errors?

Edit `mediamtx.yml`:
```yaml
hlsAllowOrigin: "*"
```

Then restart:
```bash
docker-compose restart
```

### Stream name mismatch?

The app extracts the channel number from your RTSP URL:
- `channel=4` → stream name `cam4`
- Make sure this matches your `mediamtx.yml` configuration

## For Production (Vercel)

Since Vercel is serverless, you need to host MediaMTX separately:

1. **Deploy MediaMTX** on a VPS/cloud server
2. **Set environment variable** in Vercel:
   ```
   SELF_HOSTED_TRANSCODER_URL=http://your-server-ip:8080
   ```
3. **Configure firewall** to allow access to port 8080
4. **Set up SSL** (optional but recommended)

Or use a cloud transcoding service (see `RTSP_TRANSCODING_SETUP.md`).

