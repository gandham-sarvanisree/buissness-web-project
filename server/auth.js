import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import jwt from 'jsonwebtoken';
import { db } from './db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SECRET_PATH = path.join(__dirname, 'data', '.jwt_secret');

function getJwtSecret() {
  if (process.env.JWT_SECRET) return process.env.JWT_SECRET;
  try {
    if (fs.existsSync(SECRET_PATH)) {
      const existing = fs.readFileSync(SECRET_PATH, 'utf8').trim();
      if (existing.length >= 32) return existing;
    }
  } catch {
    // ignore read error and regenerate
  }
  const generated = crypto.randomBytes(48).toString('hex');
  fs.mkdirSync(path.dirname(SECRET_PATH), { recursive: true });
  fs.writeFileSync(SECRET_PATH, generated, { mode: 0o600 });
  return generated;
}

const JWT_SECRET = getJwtSecret();

export function signAdminToken(admin) {
  return jwt.sign(
    { id: admin.id, email: admin.email, role: admin.role, name: admin.name },
    JWT_SECRET,
    { expiresIn: '24h' }
  );
}

export function extractToken(req) {
  const authHeader = req.headers.authorization || '';
  if (authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  const cookieHeader = req.headers.cookie || '';
  const match = cookieHeader.match(/(?:^|;\s*)prudhvi_admin_token=([^;]+)/);
  return match ? decodeURIComponent(match[1]) : null;
}

export const ALLOWED_ADMIN_EMAIL = (
  process.env.ADMIN_EMAIL || 'sales@prudhviinfra.com'
)
  .trim()
  .toLowerCase();

export function requireAdmin(req, res, next) {
  const token = extractToken(req);
  if (!token) {
    return res.status(401).json({ error: 'Authentication required. Please log in as a builder.' });
  }
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    const admin = db
      .prepare('SELECT id, name, email, role FROM admins WHERE id = ?')
      .get(payload.id);
    if (!admin || String(admin.email).toLowerCase() !== ALLOWED_ADMIN_EMAIL) {
      return res.status(401).json({ error: 'Unauthorized builder session.' });
    }
    req.admin = admin;
    next();
  } catch {
    return res.status(401).json({ error: 'Session expired or invalid token. Please log in again.' });
  }
}
