const { Sequelize } = require('sequelize');
const path = require('path');

const env = process.env.NODE_ENV || 'development';

const config = {
  development: {
    dialect: 'sqlite',
    storage: path.join(__dirname, '../../database/construction_app.db'),
    logging: console.log,
  },

  production: {
    dialect: 'postgres',
    host: process.env.DB_HOST,
    port: process.env.DB_PORT || 5432,
    database: process.env.DB_NAME,
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    logging: false,
    pool: {
      max: 10,
      min: 0,
      acquire: 30000,
      idle: 10000,
    },
    dialectOptions: {
      ssl: process.env.DB_SSL === 'true' ? { require: true, rejectUnauthorized: false } : false
    }
  }
};

const db = config[env];

// Create Sequelize instance
const sequelize = new Sequelize(
  db.database,
  db.username,
  db.password,
  {
    host: db.host,
    dialect: db.dialect,
    port: db.port,
    logging: db.logging,
    pool: db.pool,
    storage: db.storage,
    dialectOptions: db.dialectOptions,
  }
);

// Test connection
async function testConnection() {
  try {
    await sequelize.authenticate();
    console.log(`✅ Connected to ${env} database successfully.`);
  } catch (error) {
    console.error(`❌ Database connection failed:`, error);
  }
}

// Sync models
async function initializeDatabase() {
  await testConnection();

  try {
    // ⚡ Only sync if you are sure about schema changes
    await sequelize.sync({ alter: true });
    console.log('✅ Database synced.');
  } catch (error) {
    console.error('❌ Sync failed:', error);
  }
}

module.exports = {
  sequelize,
  testConnection,
  initializeDatabase,
};
