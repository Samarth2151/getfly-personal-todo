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
  .map((origin) => origin.trim())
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

async function startServer() {
  await mongoose.connect(process.env.MONGO_URI);
  const port = process.env.PORT || 5000;
  app.listen(port, () => console.log(`Server listening on port ${port}`));
}

if (require.main === module) {
  startServer().catch((error) => {
    console.error('Failed to connect to MongoDB:', error);
    process.exit(1);
  });
}

module.exports = { app, startServer };
