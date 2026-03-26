const { Pool } = require('pg');
const { getDbConfig } = require('../config/env');

const dbConfig = getDbConfig();

const pool = new Pool({
  host: dbConfig.host,
  port: dbConfig.port,
  database: dbConfig.database,
  user: dbConfig.user,
  password: dbConfig.password,
  ssl: dbConfig.ssl,
});

module.exports = {
  pool,
};
