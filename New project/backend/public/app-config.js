window.DROPZO_CONFIG = {
  "defaultLocalApiBase": "http://localhost:5050",
  "hostedApiPlaceholder": "https://your-backend-domain.com",
  "storageKey": "dropzo_api_base",
  "firebase": {
    "apiKey": "your_firebase_api_key",
    "authDomain": "your-project.firebaseapp.com",
    "projectId": "your-project-id",
    "storageBucket": "your-project.firebasestorage.app",
    "messagingSenderId": "your_messaging_sender_id",
    "appId": "your_firebase_app_id",
    "measurementId": "your_measurement_id"
  }
};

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
