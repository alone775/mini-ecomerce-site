import dotenv from 'dotenv';
import app from './app.js';
import { initializeDatabase } from './db/init.js';

dotenv.config();

const PORT = Number(process.env.PORT) || 5000;

const startServer = async () => {
  try {
    const seedInfo = await initializeDatabase();
    console.log(
      seedInfo.seeded
        ? `[Startup] PostgreSQL connected & seeded ${seedInfo.count} products.`
        : `[Startup] PostgreSQL connected (${seedInfo.count} products available).`
    );

    app.listen(PORT, () => {
      console.log(`[Startup] Express API listening on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('[Startup] Failed to start server:', err.message);
    process.exit(1);
  }
};

startServer();
