require('dotenv/config');

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const { rateLimit } = require('express-rate-limit');
const authRoutes = require('./routes/authRoutes');
const taskRoutes = require('./routes/taskRoutes');

const app = express();
const configuredOrigins = (process.env.CLIENT_URL || '')
  .split(',')
  .map((origin) => origin.trim().replace(/\/+$/, ''))
  .filter(Boolean);
const allowedOrigins = [...new Set([...configuredOrigins, 'http://localhost:5173'])];

app.use(helmet());
app.use(cors({ origin: allowedOrigins, credentials: true }));
app.use(express.json());

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { message: 'Too many authentication requests. Please try again later.' },
});

app.get('/api/health', (req, res) => res.status(200).json({ status: 'ok' }));
app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/tasks', taskRoutes);

app.use((req, res) => res.status(404).json({ message: 'Route not found' }));

app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);

  if (error && (error.name === 'CastError' || error.name === 'ValidationError')) {
    return res.status(400).json({ message: error.message || 'Invalid request data' });
  }
  if (error && error.code === 11000) {
    return res.status(409).json({ message: 'A record with this value already exists' });
  }

  console.error(error);
  return res.status(500).json({ message: 'Internal server error' });
});

let httpServer;
let isShuttingDown = false;
let shutdownPromise;

async function startServer() {
  await mongoose.connect(process.env.MONGO_URI);
  if (isShuttingDown) {
    await mongoose.disconnect();
    return null;
  }

  const port = Number(process.env.PORT) || 5000;
  httpServer = app.listen(port, '0.0.0.0', () => console.log(`Server listening on port ${port}`));
  return httpServer;
}

function gracefulShutdown(signal) {
  if (shutdownPromise) return shutdownPromise;
  isShuttingDown = true;
  console.log(`Received ${signal}; shutting down gracefully.`);

  shutdownPromise = (async () => {
    try {
      if (httpServer?.listening) {
        await new Promise((resolve, reject) => {
          httpServer.close((error) => (error ? reject(error) : resolve()));
        });
      }
      await mongoose.disconnect();
      process.exitCode = 0;
    } catch (error) {
      console.error('Error during graceful shutdown:', error);
      process.exitCode = 1;
    }
  })();

  return shutdownPromise;
}

if (require.main === module) {
  process.once('SIGTERM', () => { void gracefulShutdown('SIGTERM'); });
  process.once('SIGINT', () => { void gracefulShutdown('SIGINT'); });
  startServer().catch((error) => {
    if (!isShuttingDown) {
      console.error('Failed to connect to MongoDB:', error);
      process.exitCode = 1;
    }
  });
}

module.exports = { app, startServer, gracefulShutdown };
