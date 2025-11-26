# Vercel Deployment Guide

## Required Environment Variables

Your Vercel deployment requires the following Firebase environment variables to be set in the Vercel dashboard.

### Setting Environment Variables in Vercel

1. Go to your project in [Vercel Dashboard](https://vercel.com/dashboard)
2. Navigate to **Settings** → **Environment Variables**
3. Add the following variables (all must start with `NEXT_PUBLIC_`):

```
NEXT_PUBLIC_FIREBASE_API_KEY=your-api-key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
NEXT_PUBLIC_FIREBASE_APP_ID=your-app-id
```

### Optional Environment Variables

For RTSP stream conversion (if using MediaMTX):

```
MEDIA_SERVER_URL=http://your-media-server:8080
NEXT_PUBLIC_MEDIA_SERVER_URL=http://your-media-server:8080
```

**Note:** `NEXT_PUBLIC_*` variables are exposed to the browser. `MEDIA_SERVER_URL` (without `NEXT_PUBLIC_`) is server-side only.

## Getting Firebase Configuration

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project
3. Go to **Project Settings** (gear icon)
4. Scroll down to **Your apps** section
5. Click on your web app or create a new one
6. Copy the configuration values

## Verifying Deployment

After setting environment variables:

1. **Redeploy** your application in Vercel (or push a new commit)
2. Check the **Deployments** tab for any build errors
3. Visit your site and check the browser console for errors

## Common Issues

### "Loading session…" Stuck

This usually means:
- Firebase environment variables are missing or incorrect
- Check Vercel deployment logs for Firebase initialization errors
- Verify all `NEXT_PUBLIC_FIREBASE_*` variables are set

### Firebase Authentication Not Working

1. **Check Firebase Console**:
   - Enable Authentication methods (Email/Password, Google)
   - Add your Vercel domain to authorized domains

2. **Check Firestore Rules**:
   - Deploy the `firestore.rules` file to Firebase
   - Go to Firestore Database → Rules
   - Copy and paste the rules from `firestore.rules`

3. **Check Browser Console**:
   - Look for CORS errors
   - Look for Firebase initialization errors

### RTSP Streams Not Working

- MediaMTX must be running and accessible from your Vercel deployment
- For production, use a publicly accessible MediaMTX server
- Set `MEDIA_SERVER_URL` to your MediaMTX server URL

## Firebase Authorized Domains

Make sure to add your Vercel domain to Firebase:

1. Go to Firebase Console → Authentication → Settings
2. Under **Authorized domains**, add:
   - `video-cctv.vercel.app`
   - `your-custom-domain.com` (if using custom domain)

## Firestore Rules Deployment

Deploy your Firestore security rules:

```bash
# Install Firebase CLI if not already installed
npm install -g firebase-tools

# Login to Firebase
firebase login

# Initialize Firebase (if not already done)
firebase init firestore

# Deploy rules
firebase deploy --only firestore:rules
```

Or manually:
1. Go to Firebase Console → Firestore Database → Rules
2. Copy contents from `firestore.rules`
3. Paste and publish

## Testing

After deployment:
1. Visit `https://video-cctv.vercel.app/login`
2. Try logging in with email/password or Google
3. Check browser console for any errors
4. Verify dashboard loads correctly

