const fs = require('node:fs');
const path = require('node:path');
const env = require('./config/env');
const { connectDB, disconnectDB } = require('./config/db');
const createApp = require('./app');
const { seedDatabase } = require('./seed/seedData');

let embeddedServer = null;

async function connectWithFallback() {
  try {
    await connectDB(env.mongoUri);
    console.log(`Connected to MongoDB at ${env.mongoUri}`);
    return;
  } catch (primaryErr) {
    if (env.nodeEnv !== 'development' || !env.allowEmbeddedMongoFallback) {
      throw primaryErr;
    }

    console.warn(
      `Primary MongoDB (${env.mongoUri}) unavailable: ${primaryErr.message}. Starting persistent local embedded MongoDB...`
    );

    const { MongoMemoryServer } = require('mongodb-memory-server');
    const dbPath = path.resolve(__dirname, '..', '.mongo-data');
    fs.mkdirSync(dbPath, { recursive: true });

    embeddedServer = await MongoMemoryServer.create({
      instance: {
        dbPath,
        storageEngine: 'wiredTiger',
        dbName: 'incidentpulse',
      },
    });

    const embeddedUri = embeddedServer.getUri('incidentpulse');
    await connectDB(embeddedUri);
    console.log(`Connected to local embedded MongoDB (${embeddedUri})`);

    const seedResult = await seedDatabase({ clearExisting: false });
    if (seedResult.seeded) {
      console.log('Seeded initial sample incidents and runbooks for local development.');
    }
  }
}

async function startServer() {
  try {
    await connectWithFallback();

    const app = createApp();
    const server = app.listen(env.port, () => {
      console.log(`IncidentPulse API listening on http://localhost:${env.port}`);
    });

    const shutdown = async () => {
      server.close(async () => {
        await disconnectDB();
        if (embeddedServer) {
          await embeddedServer.stop();
        }
        process.exit(0);
      });
    };

    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
  } catch (err) {
    console.error('Failed to start IncidentPulse API:', err.message);
    process.exit(1);
  }
}

startServer();
