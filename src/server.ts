import { config } from './config/env';
import { Database } from './config/database';
import app from './app';

const start = async (): Promise<void> => {
  const database = Database.getInstance();
  await database.connect();

  const server = app.listen(config.port, () => {
    console.log(`
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  PoliceShop API
  Mode: ${config.nodeEnv.toUpperCase()}
  Port: ${config.port}
  URL:  http://localhost:${config.port}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    `);
  });

  const shutdown = async (signal: string) => {
    console.log(`\n${signal} received. Shutting down gracefully...`);
    server.close(async () => {
      await database.disconnect();
      process.exit(0);
    });
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));

  process.on('unhandledRejection', (reason: Error | any) => {
    console.error('Unhandled Rejection:', reason.message || reason);
    server.close(() => process.exit(1));
  });

  process.on('uncaughtException', (error: Error) => {
    console.error('Uncaught Exception:', error.message);
    process.exit(1);
  });
};

start();
