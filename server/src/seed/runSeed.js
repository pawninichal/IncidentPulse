const env = require('../config/env');
const { connectDB, disconnectDB } = require('../config/db');
const { seedDatabase } = require('./seedData');

async function main() {
  const clearExisting = process.argv.includes('--reset');
  await connectDB(env.mongoUri);
  const result = await seedDatabase({ clearExisting });
  console.log(result.message, {
    runbooksCreated: result.runbooksCreated,
    incidentsCreated: result.incidentsCreated,
  });
  await disconnectDB();
}

main().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});

