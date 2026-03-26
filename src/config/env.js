const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(process.cwd(), '.env') });

function readEnv(name, { required = true, defaultValue = '' } = {}) {
  const rawValue = process.env[name];
  const value = typeof rawValue === 'string' ? rawValue.trim() : '';

  if (!value) {
    if (!required) return defaultValue;
    throw new Error(`Falta variable de entorno requerida: ${name}`);
  }

  return value;
}

function toNumber(name, value) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) {
    throw new Error(`La variable ${name} debe ser numerica.`);
  }
  return parsed;
}

function getDbConfig() {
  const host = readEnv('DB_HOST');
  const port = toNumber('DB_PORT', readEnv('DB_PORT'));
  const database = readEnv('DB_NAME');
  const user = readEnv('DB_USER');
  const password = readEnv('DB_PASS');
  const sslEnabled = readEnv('DB_SSL', { required: false, defaultValue: 'false' })
    .toLowerCase()
    .trim();

  return {
    host,
    port,
    database,
    user,
    password,
    ssl: sslEnabled === 'true' ? { rejectUnauthorized: false } : false,
  };
}

module.exports = {
  getDbConfig,
};
