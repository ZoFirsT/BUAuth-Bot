import { readFileSync, writeFileSync, existsSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DB_PATH = resolve(__dirname, '..', '..', 'users.json');

let cache = null;

function load() {
  if (cache) return cache;
  if (!existsSync(DB_PATH)) {
    cache = {};
    return cache;
  }
  try {
    cache = JSON.parse(readFileSync(DB_PATH, 'utf-8'));
  } catch {
    cache = {};
  }
  return cache;
}

function save() {
  writeFileSync(DB_PATH, JSON.stringify(cache, null, 2), 'utf-8');
}

export function getUser(userId) {
  const db = load();
  return db[userId] || null;
}

export function setUserIG(userId, ig) {
  const db = load();
  if (!db[userId]) {
    db[userId] = {};
  }
  db[userId].ig = ig || null;
  db[userId].updatedAt = new Date().toISOString();
  cache = db;
  save();
}

export function getUserIG(userId) {
  const user = getUser(userId);
  return user?.ig || null;
}
