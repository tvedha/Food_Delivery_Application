const bcrypt = require('bcrypt');
const { Client } = require('pg');
require('dotenv').config();

async function run() {
  const hash = await bcrypt.hash('admin123', 10);
  const client = new Client({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_DATABASE,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT,
  });
  await client.connect();
  await client.query("UPDATE admins SET password_hash = $1 WHERE username = 'admin'", [hash]);
  console.log('Admin password updated to admin123');
  await client.end();
}
run().catch(console.error);
