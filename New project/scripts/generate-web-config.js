const fs = require("fs");
const path = require("path");

const outputPath = path.join(__dirname, "..", "backend", "public", "app-config.js");

const config = {
  defaultLocalApiBase: process.env.DROPZO_WEB_LOCAL_API_BASE || "http://localhost:5050",
  hostedApiPlaceholder: process.env.DROPZO_WEB_HOSTED_API_BASE || "https://your-backend-domain.com",
  storageKey: "dropzo_api_base",
  firebase: {
    apiKey: process.env.DROPZO_FIREBASE_API_KEY || "your_firebase_api_key",
    authDomain: process.env.DROPZO_FIREBASE_AUTH_DOMAIN || "your-project.firebaseapp.com",
    projectId: process.env.DROPZO_FIREBASE_PROJECT_ID || "your-project-id",
    storageBucket: process.env.DROPZO_FIREBASE_STORAGE_BUCKET || "your-project.firebasestorage.app",
    messagingSenderId: process.env.DROPZO_FIREBASE_MESSAGING_SENDER_ID || "your_messaging_sender_id",
    appId: process.env.DROPZO_FIREBASE_APP_ID || "your_firebase_app_id",
    measurementId: process.env.DROPZO_FIREBASE_MEASUREMENT_ID || "your_measurement_id"
  }
};

const fileContent = `window.DROPZO_CONFIG = ${JSON.stringify(config, null, 2)};

window.getDropzoApiBase = function getDropzoApiBase() {
  const saved = localStorage.getItem(window.DROPZO_CONFIG.storageKey);
  if (saved) {
    return saved;
  }

  const host = window.location.hostname;
  if (host === "localhost" || host === "127.0.0.1") {
    return window.DROPZO_CONFIG.defaultLocalApiBase;
  }

  return window.DROPZO_CONFIG.hostedApiPlaceholder;
};

window.setDropzoApiBase = function setDropzoApiBase(value) {
  localStorage.setItem(window.DROPZO_CONFIG.storageKey, value);
};
`;

fs.mkdirSync(path.dirname(outputPath), { recursive: true });
fs.writeFileSync(outputPath, fileContent);
console.log(`Generated ${outputPath}`);
