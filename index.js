const { initializeApp, cert } = require('firebase-admin/app');
const { getDatabase } = require('firebase-admin/database');
const { getMessaging } = require('firebase-admin/messaging');

// Load the service account key
let serviceAccount;
try {
  if (process.env.FIREBASE_SERVICE_ACCOUNT) {
    serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
  } else {
    serviceAccount = require('./serviceAccountKey.json');
  }
} catch (error) {
  console.error("FATAL ERROR: serviceAccountKey.json is missing or FIREBASE_SERVICE_ACCOUNT env var is invalid!");
  process.exit(1);
}

// Initialize Firebase Admin
const app = initializeApp({
  credential: cert(serviceAccount),
  databaseURL: "https://thi-monitor-notification-default-rtdb.asia-southeast1.firebasedatabase.app"
});

console.log("Firebase Admin Initialized successfully.");

const db = getDatabase(app);
const messaging = getMessaging(app);

// Start the listener
const { startListener } = require('./databaseListener');
startListener(db, messaging);

// --- FREE HOSTING HEALTH CHECK ---
// Most free hosting platforms (like Render, Heroku) require a web server to bind 
// to a port, otherwise they kill the process thinking it crashed.
const express = require('express');
const webApp = express();
const port = process.env.PORT || 3000;

webApp.get('/', (req, res) => res.send('THI Notification Server is Active & Monitoring!'));

webApp.listen(port, () => {
  console.log(`Health check web server listening on port ${port}`);
});
