const { Sequelize } = require('sequelize');
const { getDbConfig } = require('../config/env');

const dbConfig = getDbConfig();

const sequelize = new Sequelize(dbConfig.database, dbConfig.user, dbConfig.password, {
  host: dbConfig.host,
  port: dbConfig.port,
  dialect: 'postgres',
  logging: false,
  dialectOptions: dbConfig.ssl ? { ssl: dbConfig.ssl } : {},
});

module.exports = {
  sequelize,
};
