let currentState = 'SAFE';

const sendNotification = async (db, messaging, title, body, state) => {
  console.log(`[${state}] Preparing to send notification: "${title}"`);
  
  try {
    const devicesSnapshot = await db.ref('devices').once('value');
    if (!devicesSnapshot.exists()) {
      console.log("No registered devices found. Skipping notification.");
      return;
    }

    const tokens = [];
    devicesSnapshot.forEach((childSnapshot) => {
      const data = childSnapshot.val();
      if (data && data.token) {
        tokens.push(data.token);
      }
    });

    if (tokens.length === 0) {
      console.log("No valid tokens found. Skipping notification.");
      return;
    }

    const message = {
      notification: {
        title: title,
        body: body,
      },
      android: {
        priority: 'high',
        notification: {
          channelId: 'thi_monitor_channel',
          sound: 'default'
        }
      },
      tokens: tokens,
    };

    const response = await messaging.sendEachForMulticast(message);
    console.log(`Successfully sent message to ${response.successCount} devices.`);
    if (response.failureCount > 0) {
      console.warn(`Failed to send to ${response.failureCount} devices.`);
    }
  } catch (error) {
    console.error("Error sending push notification:", error);
  }
};

const processReadings = async (db, messaging, thi, threshold1, threshold2) => {
  let newState = 'SAFE';

  if (thi >= threshold2) {
    newState = 'CRITICAL';
  } else if (thi >= threshold1) {
    newState = 'WARNING';
  }

  if (newState === currentState) {
    return;
  }

  console.log(`State transition: ${currentState} -> ${newState} (THI: ${thi.toFixed(1)})`);
  currentState = newState;

  if (newState === 'WARNING') {
    await sendNotification(db, messaging, "⚠ Heat Stress Warning", `THI crossed Threshold 1.\nCurrent THI : ${thi.toFixed(1)}`, newState);
  } else if (newState === 'CRITICAL') {
    await sendNotification(db, messaging, "🚨 Critical Heat Stress", `THI crossed Threshold 2.\nCooling Fan Activated Automatically.\nCurrent THI : ${thi.toFixed(1)}`, newState);
  } else if (newState === 'SAFE') {
    await sendNotification(db, messaging, "✅ Heat Stress Cleared", `THI returned to safe zone.\nCurrent THI : ${thi.toFixed(1)}`, newState);
  }
};

module.exports = {
  processReadings,
};
