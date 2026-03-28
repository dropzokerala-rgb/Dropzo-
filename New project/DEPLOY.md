# Dropzo Deployment Guide

This guide shows how to deploy:

- frontend pages to Firebase Hosting
- backend API to Render
- real Firebase phone OTP on the hosted domain

## What You Will Deploy

### Frontend

Hosted from:

- [backend/public](C:\Users\muhammed nihal\Documents\New project\backend\public)

Main pages:

- `/user`
- `/rider`
- `/admin`

### Backend

API from:

- [backend/server.js](C:\Users\muhammed nihal\Documents\New project\backend\server.js)

Main endpoints:

- `POST /api/auth/login`
- `GET /orders`
- `POST /order`
- `PUT /order/:id`

## Part 1: Deploy Backend To Render

### 1. Push project to GitHub

Put this project into a GitHub repository first.

### 2. Create Render Web Service

Go to [Render Dashboard](https://dashboard.render.com/) and:

1. Click `New`
2. Choose `Web Service`
3. Connect your GitHub repo
4. Select this project repo

### 3. Configure Render service

Use these settings:

- Name: `dropzo-backend`
- Root Directory: `backend`
- Runtime: `Node`
- Build Command: `npm install`
- Start Command: `node server.js`

If Render asks for a port, it will inject `PORT` automatically.

### 4. Add environment variable

Add:

- `DATA_DIR=/opt/render/project/src/data`

### 5. Health check

Use:

```txt
/health
```

### 6. Persistent data

Because this backend stores orders in a JSON file, attach a persistent disk in Render if you want order data to survive redeploys and restarts.

Recommended:

- mount path that matches your `DATA_DIR`

Example:

```txt
/opt/render/project/src/data
```

### 7. Deploy

After deploy finishes, copy your backend URL.

Example:

```txt
https://dropzo-backend.onrender.com
```

## Part 2: Deploy Frontend To Firebase Hosting

### 1. Install Firebase CLI

Run:

```bash
npm install -g firebase-tools
```

### 2. Log in

Run:

```bash
firebase login
```

### 3. Confirm project files exist

These are already prepared:

- [firebase.json](C:\Users\muhammed nihal\Documents\New project\firebase.json)
- [.firebaserc](C:\Users\muhammed nihal\Documents\New project\.firebaserc)

### 4. Deploy hosting

From project root:

```bash
firebase deploy --only hosting
```

After deploy, Firebase will give you a hosting URL, for example:

```txt
https://dropzo-4ff67.web.app
```

## Part 3: Connect Hosted Frontend To Render Backend

Open these hosted pages:

- `https://your-domain/user`
- `https://your-domain/rider`
- `https://your-domain/admin`

Each page now includes a `Backend API URL` field.

Paste your Render backend URL there, for example:

```txt
https://dropzo-backend.onrender.com
```

The page stores that URL in browser local storage.

## Part 4: Enable Real Firebase Phone OTP

Real phone OTP will not fully work on plain localhost browser pages. It needs the hosted domain.

### 1. Open Firebase Console

Go to:

- [Firebase Console](https://console.firebase.google.com/)

Choose project:

- `dropzo-4ff67`

### 2. Enable Phone Authentication

Go to:

- `Authentication`
- `Sign-in method`
- enable `Phone`

### 3. Add authorized domains

In Firebase Authentication authorized domains, add your Firebase Hosting domain.

Examples:

- `dropzo-4ff67.web.app`
- `dropzo-4ff67.firebaseapp.com`

If you connect a custom domain, add that too.

### 4. Test OTP

Open:

- hosted `/user`
- hosted `/rider`

Use:

- `Send OTP`
- `Verify OTP`

That will use Firebase `signInWithPhoneNumber` with reCAPTCHA on the hosted domain.

## Part 5: Test Complete Flow

### User test

1. Open hosted `/user`
2. Set backend URL to your Render backend
3. Log in with phone
4. Place an order

### Rider test

1. Open hosted `/rider`
2. Set backend URL to your Render backend
3. Log in with phone
4. Accept order
5. Mark picked
6. Mark delivered

### Admin test

1. Open hosted `/admin`
2. Set backend URL to your Render backend
3. Assign riders
4. Change status

## Files Used For Deployment

### Firebase Hosting

- [firebase.json](C:\Users\muhammed nihal\Documents\New project\firebase.json)
- [.firebaserc](C:\Users\muhammed nihal\Documents\New project\.firebaserc)
- [backend/public/home.html](C:\Users\muhammed nihal\Documents\New project\backend\public\home.html)
- [backend/public/user.html](C:\Users\muhammed nihal\Documents\New project\backend\public\user.html)
- [backend/public/rider.html](C:\Users\muhammed nihal\Documents\New project\backend\public\rider.html)
- [backend/public/index.html](C:\Users\muhammed nihal\Documents\New project\backend\public\index.html)
- [backend/public/app-config.js](C:\Users\muhammed nihal\Documents\New project\backend\public\app-config.js)

### Render Backend

- [render.yaml](C:\Users\muhammed nihal\Documents\New project\render.yaml)
- [backend/server.js](C:\Users\muhammed nihal\Documents\New project\backend\server.js)
- [backend/store.js](C:\Users\muhammed nihal\Documents\New project\backend\store.js)

## Notes

- Frontend and backend are deployed separately
- Backend URL is configurable in the UI
- JSON storage is okay for MVP, but production should move to a real database later
- Firebase Phone Auth is ready for hosted deployment, not full localhost browser OTP

## Production Env Example

Reference file:

- [.env.example](C:\Users\muhammed nihal\Documents\New project\.env.example)

Useful values:

```txt
PORT=5050
USER_PORT=5101
RIDER_PORT=5102
ADMIN_PORT=5103
DATA_DIR=./backend/data
```

Render example:

```txt
PORT=10000
DATA_DIR=/opt/render/project/src/data
```

## Custom Domain Checklist

If you want a custom domain for the hosted frontend:

1. Add the custom domain in Firebase Hosting
2. Update DNS records exactly as Firebase shows
3. Wait for SSL provisioning to complete
4. Add the custom domain in Firebase Authentication authorized domains
5. Open the hosted User and Rider pages using that custom domain
6. Test `Send OTP` again

Recommended domains to authorize in Firebase Auth:

- `dropzo-4ff67.web.app`
- `dropzo-4ff67.firebaseapp.com`
- your custom domain, for example `app.dropzo.com`

## Troubleshooting

### OTP not working

Check:

1. Phone Authentication enabled in Firebase
2. Hosted domain added to Firebase Auth authorized domains
3. Page is not running on plain localhost browser URL
4. reCAPTCHA is visible and not blocked by browser extensions

### Hosted page loads but API fails

Check:

1. Backend API URL field is set correctly in the page
2. Render backend is live
3. Backend health URL works:

```txt
https://your-backend-domain.com/health
```

### Orders disappear after backend redeploy

Cause:

- JSON storage is file-based
- Render filesystem is ephemeral unless you attach a persistent disk

Fix:

1. Attach a persistent disk in Render
2. Mount it at the same `DATA_DIR`

### Rider list is empty

Cause:

- no rider has logged in yet

Fix:

1. Open Rider page
2. log in with phone
3. refresh Admin

### Local pages work but hosted pages do not

Check:

1. Hosted pages are using the deployed backend URL, not localhost
2. Firebase Hosting deploy completed successfully
3. Browser local storage does not contain an old wrong API URL

Quick fix:

- clear local storage for the hosted site
- re-enter backend URL
