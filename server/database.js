import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import path from 'path';
import { fileURLToPath } from 'url';

import {
  PRODUCTS,
  CUSTOMERS,
  SEED_INVENTORY,
  SEED_SALES,
  SEED_CHARITY
} from '../src/data/seeds.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let dbPromise = null;

export async function getDb() {
  if (dbPromise) return dbPromise;

  dbPromise = open({
    filename: path.join(__dirname, 'powermed.db'),
    driver: sqlite3.Database
  }).then(async (db) => {
    await initDb(db);
    return db;
  });

  return dbPromise;
}

async function initDb(db) {
  await db.exec(`
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT UNIQUE
    );
    CREATE TABLE IF NOT EXISTS customers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT UNIQUE
    );
    CREATE TABLE IF NOT EXISTS inventory (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT,
      variant TEXT,
      cost REAL,
      qty INTEGER,
      entry TEXT,
      autoFrom TEXT
    );
    CREATE TABLE IF NOT EXISTS sales (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT,
      customer TEXT,
      price REAL,
      qty INTEGER,
      remarks TEXT,
      co TEXT,
      item TEXT,
      inclusives TEXT
    );
    CREATE TABLE IF NOT EXISTS charity (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT,
      beneficiary TEXT,
      cost REAL,
      qty INTEGER,
      item TEXT
    );
  `);

  // Check if we need to seed
  const productCount = await db.get('SELECT COUNT(*) as count FROM products');
  if (productCount.count === 0) {
    console.log('Seeding initial data...');
    
    for (const p of PRODUCTS) {
      await db.run('INSERT INTO products (name) VALUES (?)', p);
    }
    
    for (const c of CUSTOMERS) {
      await db.run('INSERT INTO customers (name) VALUES (?)', c);
    }

    for (const inv of SEED_INVENTORY) {
      await db.run(
        'INSERT INTO inventory (id, date, variant, cost, qty, entry, autoFrom) VALUES (?, ?, ?, ?, ?, ?, ?)',
        inv.id, inv.date, inv.variant, inv.cost, inv.qty, inv.entry, inv.autoFrom ? JSON.stringify(inv.autoFrom) : null
      );
    }

    for (const s of SEED_SALES) {
      await db.run(
        'INSERT INTO sales (id, date, customer, price, qty, remarks, co, item, inclusives) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
        s.id, s.date, s.customer, s.price, s.qty, s.remarks, s.co, s.item, s.inclusives ? JSON.stringify(s.inclusives) : null
      );
    }

    for (const c of SEED_CHARITY) {
      await db.run(
        'INSERT INTO charity (id, date, beneficiary, cost, qty, item) VALUES (?, ?, ?, ?, ?, ?)',
        c.id, c.date, c.beneficiary, c.cost, c.qty, c.item
      );
    }
    console.log('Seeding complete!');
  }
}
