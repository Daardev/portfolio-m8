const { pool } = require('../db/pool');
const { sequelize } = require('../db/sequelize');

async function testPgPool() {
  const result = await pool.query('SELECT NOW() AS now');
  return result.rows[0];
}

async function testSequelize() {
  await sequelize.authenticate();
  const [result] = await sequelize.query('SELECT NOW() AS now');
  return result[0];
}

async function run() {
  try {
    const pgResult = await testPgPool();
    const sequelizeResult = await testSequelize();

    console.log('Conexion pg OK:', pgResult.now);
    console.log('Conexion Sequelize OK:', sequelizeResult.now);
    process.exit(0);
  } catch (error) {
    console.error('Error de conexion a PostgreSQL:', error.message);
    process.exit(1);
  } finally {
    await sequelize.close().catch(() => {});
    await pool.end().catch(() => {});
  }
}

run();
