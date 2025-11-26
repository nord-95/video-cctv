# CORS Fix Guide

## Issues Fixed

1. **RTSP URL Direct Access**: Browsers cannot access RTSP URLs directly. The component now properly converts them via the API route.

2. **CORS Errors**: MediaMTX needs proper CORS configuration to allow browser access.

3. **JSON Parse Errors**: API route now returns proper JSON with better error handling.

## Setup Steps

### 1. Start MediaMTX with CORS enabled

```bash
# Using Docker Compose
docker-compose up -d

# Or manually with CORS enabled
docker run -d \
  -p 8080:8080 \
  -p 8554:8554 \
  -e MTX_HLSALLOWORIGIN="*" \
  bluenviron/mediamtx:latest
```

### 2. Configure MediaMTX

Create `mediamtx.yml`:

```yaml
hlsAddress: :8080
hlsAllowOrigin: "*"  # Allow CORS from any origin
hlsAlwaysRemux: yes
hlsSegmentCount: 3
hlsSegmentDuration: 2s

paths:
  cam4:
    source: rtsp://homekit:homekit60@secureview.go.ro:554/cam/realmonitor?channel=4&subtype=0
    sourceOnDemand: yes
    sourceOnDemandStartTimeout: 10s
```

### 3. Verify MediaMTX is Running

```bash
# Check if MediaMTX is accessible
curl http://localhost:8080/hls/cam4/index.m3u8

# Should return HLS playlist content
```

### 4. Test the Stream

1. Add your RTSP URL in the admin panel: `rtsp://homekit:homekit60@secureview.go.ro:554/cam/realmonitor?channel=4&subtype=0`
2. The component will automatically convert it to: `http://localhost:8080/hls/cam4/index.m3u8`
3. The stream should play in the browser

## Troubleshooting

### CORS Error Still Appears

1. **Check MediaMTX CORS setting**:
   ```yaml
   hlsAllowOrigin: "*"  # Must be set in mediamtx.yml
   ```

2. **Restart MediaMTX** after changing config:
   ```bash
   docker-compose restart
   ```

3. **Check browser console** for specific CORS error details

### Stream Not Found (404)

1. **Verify stream name matches**: The API route extracts `channel=4` and creates stream name `cam4`
2. **Check MediaMTX logs**: `docker logs video-cctv-mediamtx`
3. **Verify RTSP source is accessible**: Test with VLC player first

### API Route Returns Error

1. **Check API route logs** in Next.js console
2. **Verify RTSP URL format**: Must start with `rtsp://`
3. **Test API directly**: `curl "http://localhost:3000/api/stream?rtsp=rtsp://..."`

## Production Considerations

For production, restrict CORS to your domain:

```yaml
hlsAllowOrigin: "https://yourdomain.com"
```

Or use environment variables:

```yaml
hlsAllowOrigin: "${HLS_ALLOW_ORIGIN}"
```

