# Dropzo Real App Upgrade

This project now uses:

- Firebase Auth with anonymous login for simple Expo-compatible sign-in
- Firestore to store real user and rider profile data
- Node.js backend API for real orders
- React Navigation for app structure
- Bottom tabs in the user app
- Real order polling every 5 seconds
- Root env-based configuration for Firebase and backend URLs

## Real Architecture

### Firebase

- Auth: anonymous session login
- Firestore collection: `users`
- Stored fields:
  - `name`
  - `phone`
  - `role`

## One Config File

Use the single root env template:

- [.env.example](C:\Users\muhammed nihal\Documents\New project\.env.example)

This now holds:

- Expo Firebase config
- Web Firebase config
- backend URL defaults
- backend port/data settings

Web config is generated from env with:

```bash
npm run generate:web-config
```

Generator:

- [scripts/generate-web-config.js](C:\Users\muhammed nihal\Documents\New project\scripts\generate-web-config.js)

Generated file:

- [backend/public/app-config.js](C:\Users\muhammed nihal\Documents\New project\backend\public\app-config.js)

### Backend API

The backend now supports the requested order API:

- `POST /order`
- `GET /orders`
- `PUT /order/:id`

It also keeps the earlier `/api/orders` compatibility routes for the browser tools already in this repo.

Orders are stored locally in:

- [backend/data/orders.json](C:\Users\muhammed nihal\Documents\New project\backend\data\orders.json)

## Apps

### User App

- Firebase login
- Home tab for creating orders
- Orders tab for live order tracking
- Profile tab for user settings and backend URL
- Rounded orange UI
- Loading and empty states

### Rider App

- Firebase login
- Real backend order list
- Accept order
- Mark picked
- Mark delivered
- Loading and empty states

## Backend Run

From the project root:

```bash
npm run generate:web-config
node backend/server.js
```

Backend API:

- [http://localhost:5050](http://localhost:5050)

## Firebase Hosting Prep

This project is now prepared for Firebase Hosting with:

- [firebase.json](C:\Users\muhammed nihal\Documents\New project\firebase.json)
- [.firebaserc](C:\Users\muhammed nihal\Documents\New project\.firebaserc)
- [backend/public/app-config.js](C:\Users\muhammed nihal\Documents\New project\backend\public\app-config.js)

The Hosting public directory is:

- [backend/public](C:\Users\muhammed nihal\Documents\New project\backend\public)

### Deploy Steps

1. Install Firebase CLI on your machine
2. Log in:

```bash
firebase login
```

3. Deploy hosting:

```bash
firebase deploy --only hosting
```

### Important For Real Phone OTP

According to the official Firebase docs for web phone auth and Hosting config, real SMS OTP requires a proper hosted domain that is added to Firebase Authentication authorized domains.

Official sources:

- [Firebase Hosting full config](https://firebase.google.com/docs/hosting/full-config)
- [Firebase Phone Auth for JavaScript](https://firebase.google.com/docs/auth/web/phone-auth)

Practical meaning:

- `localhost` will keep using the fallback simple phone-access flow
- your Firebase Hosting domain can use the real OTP-ready UI
- you must add the hosted domain in Firebase Auth authorized domains

### Backend URL On Hosted Pages

The hosted User, Rider, and Admin pages now let you set a backend API URL directly in the UI.

Examples:

- local backend: `http://localhost:5050`
- deployed backend: `https://your-backend-domain.com`

The pages save that value in browser local storage.

## Backend Deployment Prep

The backend is now prepared for deployment on Render with:

- [render.yaml](C:\Users\muhammed nihal\Documents\New project\render.yaml)
- [backend/store.js](C:\Users\muhammed nihal\Documents\New project\backend\store.js)

### Render Steps

1. Push this repo to GitHub
2. Create a Render Web Service from the repo
3. Use the backend root directory
4. Start command:

```bash
node server.js
```

5. Set health check path to:

```txt
/health
```

6. After deploy, copy your Render backend URL
7. Paste that backend URL into the hosted User, Rider, and Admin pages

### Important Storage Note

Per Render's current docs, web services use an ephemeral filesystem by default, so file changes are lost on restart or redeploy unless you attach a persistent disk. Because this backend stores orders in a JSON file, you should attach a persistent disk if you want data to survive redeploys.

Official sources:

- [Render Web Services docs](https://render.com/docs/web-services)
- [Render Persistent Disks docs](https://render.com/docs/disks)

Inference from those docs:

- This backend can be deployed as-is on Render
- For reliable order persistence, attach a persistent disk and keep `DATA_DIR` pointed to that mounted path

## Expo Run

### User App

```bash
cd user-app
npm install
npx expo start
```

### Rider App

```bash
cd rider-app
npm install
npx expo start
```

## Android Phone Note

If you test on a real Android phone, do not keep backend URL as `http://localhost:5050`.

Use your computer's LAN IP in the app Profile/Login screen, for example:

```txt
http://192.168.1.10:5050
```

## Exact Files Edited

### Backend

- [backend/server.js](C:\Users\muhammed nihal\Documents\New project\backend\server.js)
- [backend/data/orders.json](C:\Users\muhammed nihal\Documents\New project\backend\data\orders.json)

### User App

- [user-app/package.json](C:\Users\muhammed nihal\Documents\New project\user-app\package.json)
- [user-app/App.js](C:\Users\muhammed nihal\Documents\New project\user-app\App.js)
- [user-app/src/context/AppContext.js](C:\Users\muhammed nihal\Documents\New project\user-app\src\context\AppContext.js)
- [user-app/src/firebase.js](C:\Users\muhammed nihal\Documents\New project\user-app\src\firebase.js)
- [user-app/src/firebaseApi.js](C:\Users\muhammed nihal\Documents\New project\user-app\src\firebaseApi.js)
- [user-app/src/api.js](C:\Users\muhammed nihal\Documents\New project\user-app\src\api.js)
- [user-app/src/components/FormField.js](C:\Users\muhammed nihal\Documents\New project\user-app\src\components\FormField.js)
- [user-app/src/components/OrderCard.js](C:\Users\muhammed nihal\Documents\New project\user-app\src\components\OrderCard.js)
- [user-app/src/components/AppButton.js](C:\Users\muhammed nihal\Documents\New project\user-app\src\components\AppButton.js)
- [user-app/src/components/EmptyState.js](C:\Users\muhammed nihal\Documents\New project\user-app\src\components\EmptyState.js)
- [user-app/src/screens/LoginScreen.js](C:\Users\muhammed nihal\Documents\New project\user-app\src\screens\LoginScreen.js)
- [user-app/src/screens/HomeScreen.js](C:\Users\muhammed nihal\Documents\New project\user-app\src\screens\HomeScreen.js)
- [user-app/src/screens/OrdersScreen.js](C:\Users\muhammed nihal\Documents\New project\user-app\src\screens\OrdersScreen.js)
- [user-app/src/screens/ProfileScreen.js](C:\Users\muhammed nihal\Documents\New project\user-app\src\screens\ProfileScreen.js)

### Rider App

- [rider-app/package.json](C:\Users\muhammed nihal\Documents\New project\rider-app\package.json)
- [rider-app/App.js](C:\Users\muhammed nihal\Documents\New project\rider-app\App.js)
- [rider-app/src/context/RiderContext.js](C:\Users\muhammed nihal\Documents\New project\rider-app\src\context\RiderContext.js)
- [rider-app/src/firebase.js](C:\Users\muhammed nihal\Documents\New project\rider-app\src\firebase.js)
- [rider-app/src/firebaseApi.js](C:\Users\muhammed nihal\Documents\New project\rider-app\src\firebaseApi.js)
- [rider-app/src/api.js](C:\Users\muhammed nihal\Documents\New project\rider-app\src\api.js)
- [rider-app/src/components/AppButton.js](C:\Users\muhammed nihal\Documents\New project\rider-app\src\components\AppButton.js)
- [rider-app/src/components/FormField.js](C:\Users\muhammed nihal\Documents\New project\rider-app\src\components\FormField.js)
- [rider-app/src/components/EmptyState.js](C:\Users\muhammed nihal\Documents\New project\rider-app\src\components\EmptyState.js)
- [rider-app/src/components/RiderOrderCard.js](C:\Users\muhammed nihal\Documents\New project\rider-app\src\components\RiderOrderCard.js)
- [rider-app/src/screens/RiderLoginScreen.js](C:\Users\muhammed nihal\Documents\New project\rider-app\src\screens\RiderLoginScreen.js)
- [rider-app/src/screens/RiderScreen.js](C:\Users\muhammed nihal\Documents\New project\rider-app\src\screens\RiderScreen.js)

## What Is No Longer Mocked In The Apps

- User login is now a real Firebase auth session
- User and rider profile data are stored in Firestore
- Orders are created from the mobile app through the backend
- Orders are fetched from the backend
- Rider status updates go through the backend

## Important Remaining Setup

Before running the Expo apps, make sure:

1. Firestore is enabled in your Firebase project
2. Anonymous authentication is enabled in Firebase Auth
3. Root env values are filled in from [.env.example](C:\Users\muhammed nihal\Documents\New project\.env.example)
4. You run `npm install` inside `user-app` and `rider-app`

## Basic Production-Readiness Notes

- Real auth persistence enabled for Expo with AsyncStorage
- Real API-based order lifecycle
- Clear loading states
- Clear empty states
- Configurable backend URL for physical device testing
- Cleaner UI structure with separate user and rider flows
