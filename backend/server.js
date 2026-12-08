require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const registerNotificationListener = require('./listeners/notificationListener');
const requestLogger = require('./middleware/requestLogger');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');

const authRoutes = require('./routes/authRoutes');
const hubRoutes = require('./routes/hubRoutes');
const parcelRoutes = require('./routes/parcelRoutes');

const app = express();

// Register event listeners once at startup
registerNotificationListener();

// 1. Global request logger
app.use(requestLogger);

// 2. CORS & JSON body parser
app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || '*',
    exposedHeaders: ['X-Cache'],
  })
);
app.use(express.json());

// 3. API v1 routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/hubs', hubRoutes);
app.use('/api/v1/parcels', parcelRoutes);

// 4. 404 & global error handlers (registered last)
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`[SERVER] SwiftParcel API running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('[SERVER] Failed to start:', err.message);
    process.exit(1);
  });
