import mysql from 'mysql2/promise';
import { randomBytes, scryptSync } from 'node:crypto';
const password = process.env.IMPERIAL_ADMIN_PASSWORD;
if (!password || password.length < 12) throw new Error('Set IMPERIAL_ADMIN_PASSWORD (at least 12 characters) before running this script.');
if (!process.env.DATABASE_URL) throw new Error('Set DATABASE_URL before running this script.');
const salt = randomBytes(16).toString('hex');
const hash = `${salt}:${scryptSync(password, salt, 64).toString('hex')}`;
const db = await mysql.createConnection(process.env.DATABASE_URL);
try {
  await db.execute('INSERT INTO citizens (platform_user_id,citizen_id,display_name,password_hash,created_at) VALUES (?,?,?,?,?) ON DUPLICATE KEY UPDATE display_name=VALUES(display_name),password_hash=VALUES(password_hash)', ['RPH-81484511-8','RPH-81484511-8','Imperador de Raphaa',hash,Date.now()]);
  console.log('Conta administrativa provisionada.');
} finally { await db.end(); }
