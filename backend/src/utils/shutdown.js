/**
 * Graceful Shutdown Utility
 */

const { logger } = require('../middlewares/logger.middleware');

const gracefulShutdown = (server, signal) => {
  logger.info(`Received ${signal}, shutting down gracefully...`);
  
  server.close(async () => {
    logger.info('HTTP server closed');
    
    try {
      // Close database connection
      const db = require('../config/db');
      await db.disconnect();
      logger.info('Database connection closed');
    } catch (error) {
      logger.error('Error closing database:', error);
    }
    
    logger.info('Shutdown complete');
    process.exit(0);
  });
  
  // Force shutdown after 30 seconds
  setTimeout(() => {
    logger.error('Forced shutdown after timeout');
    process.exit(1);
  }, 30000);
};

module.exports = gracefulShutdown;
