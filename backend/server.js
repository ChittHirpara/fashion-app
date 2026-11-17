const path = require('path');
const dotenv = require('dotenv');

// Load environment variables from backend directory or root
dotenv.config({ path: path.join(__dirname, '.env') });
dotenv.config();

const mongoose = require('mongoose');
const app = require('./src/app');
const connectDB = require('./src/config/db');

const PORT = process.env.PORT || 5000;

let server;

// Connect to MongoDB
connectDB()
  .then(() => {
    server = app.listen(PORT, '0.0.0.0', () => {
      console.log(
        `[ReWear AI Backend] Server running in ${
          process.env.NODE_ENV || 'development'
        } mode on port ${PORT}`
      );
      console.log(`[ReWear AI Backend] Health check: http://localhost:${PORT}/api/health`);
    });
  })
  .catch((err) => {
    console.error('[ReWear AI Backend] Startup error:', err.message);
    process.exit(1);
  });

// Graceful shutdown handling
const handleGracefulShutdown = (signal) => {
  console.log(`[ReWear AI Backend] Received ${signal}. Commencing graceful termination...`);
  if (server) {
    server.close(async () => {
      console.log('[ReWear AI Backend] HTTP server closed.');
      try {
        await mongoose.connection.close(false);
        console.log('[ReWear AI Backend] MongoDB connection gracefully closed.');
        process.exit(0);
      } catch (err) {
        console.error('[ReWear AI Backend] Error during MongoDB disconnection:', err);
        process.exit(1);
      }
    });
  } else {
    process.exit(0);
  }
};

process.on('SIGTERM', () => handleGracefulShutdown('SIGTERM'));
process.on('SIGINT', () => handleGracefulShutdown('SIGINT'));
