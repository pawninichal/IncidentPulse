require('dotenv').config();

const env = {
  port: Number(process.env.PORT) || 5001,
  mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/incidentpulse',
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  nodeEnv: process.env.NODE_ENV || 'development',
  allowEmbeddedMongoFallback: process.env.ALLOW_EMBEDDED_MONGO_FALLBACK !== 'false',
};

module.exports = env;
