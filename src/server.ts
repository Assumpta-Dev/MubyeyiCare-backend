import app from './app';
import { env } from './config/env';
import { prisma } from './config/prisma';
import { logger } from './config/logger';
import { startScheduler } from './jobs/scheduler';

const PORT = parseInt(env.PORT, 10);

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function connectWithRetry(maxAttempts = 3, delayMs = 2000) {
  let lastError: unknown;

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      await prisma.$connect();
      logger.info('Database connected');
      return;
    } catch (error) {
      lastError = error;
      logger.warn(`Database connection attempt ${attempt}/${maxAttempts} failed`);

      if (attempt < maxAttempts) {
        await delay(delayMs);
      }
    }
  }

  throw lastError;
}

async function bootstrap() {
  try {
    await connectWithRetry();

    startScheduler();

    app.listen(PORT, () => {
      logger.info(`MubyeyiCare API running on port ${PORT} [${env.NODE_ENV}]`);
      logger.info(`Health check: http://localhost:${PORT}/health`);
      logger.info(`Swagger docs: http://localhost:${PORT}/api-docs`);
      logger.info(`Swagger spec: http://localhost:${PORT}/api-docs.json`);
    });
  } catch (error) {
    logger.error('Failed to start server', error);
    process.exit(1);
  }
}

process.on('SIGINT', async () => {
  logger.info('Shutting down gracefully...');
  await prisma.$disconnect();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  await prisma.$disconnect();
  process.exit(0);
});

process.on('unhandledRejection', (reason) => {
  logger.error('Unhandled Rejection', reason);
});

bootstrap();
