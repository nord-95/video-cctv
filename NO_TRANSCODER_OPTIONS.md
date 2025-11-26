# RTSP Streaming Without Your Own Transcoder

You don't need to host your own transcoder! Here are your options:

## Option 1: Free Cloud Service (Recommended)

### Use a Free RTSP-to-HLS Proxy Service

Several services can convert RTSP to HLS for you:

#### 1. **HLS.js with RTSP Proxy** (Free, but requires setup)
- Use a free proxy service like `rtsp-to-web`
- Or use GitHub Actions to run a transcoder

#### 2. **Cloudflare Stream** (Free tier: 100 minutes/month)
- Professional service
- Automatic transcoding
- CDN delivery

#### 3. **api.video** (Free tier available)
- 5 hours/month free
- RTSP to HLS conversion
- Easy API integration

## Option 2: Cheap VPS ($5/month)

Host MediaMTX on a cheap VPS:

### Providers:
- **DigitalOcean Droplet** - $5/month
- **Linode** - $5/month  
- **Vultr** - $5/month
- **Hetzner** - €4/month

### Setup (5 minutes):
```bash
# On your VPS
docker run -d \
  -p 8080:8080 \
  -p 8554:8554 \
  --name mediamtx \
  -v $(pwd)/mediamtx.yml:/mediamtx.yml \
  bluenviron/mediamtx:latest
```

Then set in Vercel:
```
SELF_HOSTED_TRANSCODER_URL=http://your-vps-ip:8080
```

## Option 3: Use Browser-Compatible Stream (If Available)

If your camera supports:
- **WebRTC** - Direct browser support
- **HLS** - Already browser-compatible
- **MJPEG** - Simple HTTP stream

Check if your camera has these options in addition to RTSP.

## Option 4: Client-Side Conversion (Experimental)

Use WebRTC or WebAssembly-based solutions (more complex, may have limitations).

## Recommended: Start with Free Service

1. **Sign up for api.video free tier**
2. **Set environment variable in Vercel**:
   ```
   RTSP_TRANSCODING_SERVICE_URL=https://api.video
   API_VIDEO_KEY=your-key
   ```
3. **Update API route** to use their service

## Quick Setup with Free VPS

If you want the easiest self-hosted option:

1. **Create DigitalOcean account** (get $200 free credit)
2. **Create $5/month droplet**
3. **SSH into it**:
   ```bash
   ssh root@your-droplet-ip
   ```
4. **Install Docker**:
   ```bash
   curl -fsSL https://get.docker.com -o get-docker.sh
   sh get-docker.sh
   ```
5. **Start MediaMTX**:
   ```bash
   docker run -d \
     -p 8080:8080 \
     --name mediamtx \
     -e MTX_HLSALLOWORIGIN="*" \
     bluenviron/mediamtx:latest
   ```
6. **Configure stream** via MediaMTX web UI at `http://your-droplet-ip:8080`
7. **Set in Vercel**: `SELF_HOSTED_TRANSCODER_URL=http://your-droplet-ip:8080`

Total cost: **$0** (with free credits) or **$5/month**

## What I'll Do

I'll update the code to:
1. Work without a transcoder (show helpful error)
2. Support cloud services easily
3. Provide clear setup instructions

You can start using the app immediately and add transcoding later!

