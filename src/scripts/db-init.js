const path = require('path');
const { promises: fs } = require('fs');
const { pool } = require('../db/pool');

const SQL_FILES = [
  path.join(process.cwd(), 'docs', 'sql', '001_init.sql'),
  path.join(process.cwd(), 'docs', 'sql', '002_seed.sql'),
];

async function runSqlFile(filePath) {
  const sql = await fs.readFile(filePath, 'utf-8');
  await pool.query(sql);
  console.log(`OK: ejecutado ${path.basename(filePath)}`);
}

async function run() {
  try {
    for (const filePath of SQL_FILES) {
      await runSqlFile(filePath);
    }
    console.log('Base de datos inicializada correctamente.');
    process.exit(0);
  } catch (error) {
    console.error('Error al ejecutar init SQL:', error.message);
    process.exit(1);
  } finally {
    await pool.end().catch(() => {});
  }
}

run();
