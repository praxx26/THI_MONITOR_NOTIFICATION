const { processReadings } = require('./notificationService');

const startListener = (db, messaging) => {
  console.log("Starting Firebase Realtime Database Listener...");

  let currentConfig = {
    threshold1: 72,
    threshold2: 78
  };

  db.ref('configuration').on('value', (snapshot) => {
    if (snapshot.exists()) {
      const config = snapshot.val();
      if (config.threshold1 !== undefined) currentConfig.threshold1 = config.threshold1;
      if (config.threshold2 !== undefined) currentConfig.threshold2 = config.threshold2;
      console.log(`Configuration updated: T1=${currentConfig.threshold1}, T2=${currentConfig.threshold2}`);
    }
  });

  db.ref('sensor').on('value', async (snapshot) => {
    if (snapshot.exists()) {
      const sensorData = snapshot.val();
      const thi = sensorData.thi;
      
      if (thi !== undefined) {
        await processReadings(db, messaging, thi, currentConfig.threshold1, currentConfig.threshold2);
      }
    }
  });
  
  console.log("Listening to /sensor changes...");
};

module.exports = {
  startListener,
};
