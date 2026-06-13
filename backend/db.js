// Configura la conexion a MySQL e inicializa la base de datos de la app.
const mysql = require('mysql2/promise');
const os = require('os');
const path = require('path');
require('dotenv').config();
require('dotenv').config({ path: path.join(os.homedir(), '.env') });
const { hashPassword } = require('./utils/password');

const database = process.env.MYSQL_DB || process.env.DB_NAME || 'controlpagos';
const defaultAccount = {
  name: process.env.DEFAULT_USER_NAME || 'Ricardo Martinez',
  email: (process.env.DEFAULT_USER_EMAIL || 'ricardo@controlhogar.local').toLowerCase(),
  password: process.env.DEFAULT_USER_PASSWORD || 'Ricardo123'
};

const baseConfig = {
  host: process.env.MYSQL_HOST || process.env.DB_HOST || 'localhost',
  user: process.env.MYSQL_USER || process.env.DB_USER || 'root',
  password: process.env.MYSQL_PASS || process.env.DB_PASSWORD || '',
  port: Number(process.env.MYSQL_PORT || process.env.DB_PORT || 3306),
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
};

const pool = mysql.createPool({
  ...baseConfig,
  database,
  dateStrings: true
});

async function initializeDatabase() {
  const connection = await createSetupConnection();

  await connection.query(`
    CREATE TABLE IF NOT EXISTS usuarios (
      id            INT AUTO_INCREMENT PRIMARY KEY,
      nombre        VARCHAR(100)       NOT NULL,
      email         VARCHAR(120)       NOT NULL UNIQUE,
      password_hash VARCHAR(140)       NOT NULL,
      password_salt VARCHAR(64)        NOT NULL,
      created_at    TIMESTAMP          DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await connection.query(`
    CREATE TABLE IF NOT EXISTS hogares (
      id         INT AUTO_INCREMENT PRIMARY KEY,
      usuario_id INT                NOT NULL,
      nombre     VARCHAR(100)       NOT NULL,
      tipo       VARCHAR(50)        DEFAULT 'Casa',
      direccion  VARCHAR(180)       NULL,
      created_at TIMESTAMP          DEFAULT CURRENT_TIMESTAMP,
      INDEX (usuario_id)
    )
  `);

  await connection.query(`
    CREATE TABLE IF NOT EXISTS servicios (
      id                  INT AUTO_INCREMENT PRIMARY KEY,
      usuario_id          INT                NOT NULL,
      hogar_id            INT                NOT NULL,
      categoria           VARCHAR(50)        NOT NULL DEFAULT 'Luz',
      tipo                VARCHAR(60)        NOT NULL DEFAULT 'Contrato formal',
      nombre              VARCHAR(80)        NOT NULL,
      proveedor           VARCHAR(80)        NULL,
      frecuencia          VARCHAR(40)        DEFAULT 'Mensual',
      monto_estimado      DECIMAL(10,2)      NULL,
      proximo_vencimiento DATE               NULL,
      estado              VARCHAR(30)        DEFAULT 'Activo',
      created_at          TIMESTAMP          DEFAULT CURRENT_TIMESTAMP,
      INDEX (usuario_id),
      INDEX (hogar_id)
    )
  `);

  await connection.query(`
    CREATE TABLE IF NOT EXISTS pagos (
      id           INT AUTO_INCREMENT PRIMARY KEY,
      servicio     VARCHAR(50)        NOT NULL,
      monto        DECIMAL(10,2)      NOT NULL,
      fecha_limite DATE               NOT NULL,
      estado       ENUM('Pendiente','Pagado') DEFAULT 'Pendiente'
    )
  `);

  await ensureColumn(connection, 'pagos', 'usuario_id', 'INT NULL');
  await ensureColumn(connection, 'pagos', 'hogar_id', 'INT NULL');
  await ensureColumn(connection, 'pagos', 'servicio_id', 'INT NULL');
  await ensureColumn(connection, 'pagos', 'proveedor', 'VARCHAR(80) NULL');
  await ensureColumn(connection, 'pagos', 'notas', 'VARCHAR(255) NULL');
  await ensureColumn(connection, 'pagos', 'fecha_pago', 'DATE NULL');
  await ensureDefaultAccount(connection);

  await connection.end();
}

async function createSetupConnection() {
  try {
    const connection = await mysql.createConnection(baseConfig);
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${database}\``);
    await connection.query(`USE \`${database}\``);
    return connection;
  } catch (error) {
    if (!['ER_DBACCESS_DENIED_ERROR', 'ER_ACCESS_DENIED_ERROR'].includes(error.code)) {
      throw error;
    }

    return mysql.createConnection({
      ...baseConfig,
      database
    });
  }
}

async function ensureColumn(connection, table, column, definition) {
  const [columns] = await connection.query(
    `SELECT COLUMN_NAME
     FROM INFORMATION_SCHEMA.COLUMNS
     WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ? AND COLUMN_NAME = ?`,
    [database, table, column]
  );

  if (columns.length === 0) {
    await connection.query(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
  }
}

async function ensureDefaultAccount(connection) {
  const [users] = await connection.query('SELECT id FROM usuarios WHERE email = ?', [defaultAccount.email]);
  let userId = users[0]?.id;

  if (!userId) {
    const { hash, salt } = hashPassword(defaultAccount.password);
    const [result] = await connection.query(
      'INSERT INTO usuarios (nombre, email, password_hash, password_salt) VALUES (?, ?, ?, ?)',
      [defaultAccount.name, defaultAccount.email, hash, salt]
    );
    userId = result.insertId;
  }

  const [homes] = await connection.query('SELECT id FROM hogares WHERE usuario_id = ? LIMIT 1', [userId]);
  if (homes.length === 0) {
    await connection.query('INSERT INTO hogares (usuario_id, nombre, tipo) VALUES (?, ?, ?)', [
      userId,
      'Casa principal',
      'Casa'
    ]);
  }
}

module.exports = {
  pool,
  initializeDatabase
};
