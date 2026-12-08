const parcelEvents = require('../events/parcelEvents');

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const registerNotificationListener = () => {
  parcelEvents.on('parcel-booked', async ({ trackingId, destinationCity, customerEmail }) => {
    try {
      console.log(
        `[NOTIFY] start | ${new Date().toISOString()} | Dispatching SMS for ${trackingId} (${destinationCity}) to ${customerEmail}`
      );
      await sleep(2000);
      console.log(
        `[NOTIFY] done  | ${new Date().toISOString()} | SMS sent for ${trackingId} (${destinationCity})`
      );
    } catch (err) {
      console.error(`[NOTIFY] error | ${new Date().toISOString()} |`, err.message);
    }
  });
};

module.exports = registerNotificationListener;
