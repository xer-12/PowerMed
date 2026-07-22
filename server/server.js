import express from 'express';
import cors from 'cors';
import { getDb } from './database.js';

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// --- Products API ---
app.get('/api/products', async (req, res) => {
  const db = await getDb();
  const rows = await db.all('SELECT name FROM products');
  res.json(rows.map(r => r.name));
});
app.post('/api/products', async (req, res) => {
  const db = await getDb();
  try {
    await db.run('INSERT INTO products (name) VALUES (?)', req.body.name);
    res.status(201).json({ success: true });
  } catch (err) {
    res.status(400).json({ error: 'Failed to add product' });
  }
});
app.delete('/api/products/:name', async (req, res) => {
  const db = await getDb();
  await db.run('DELETE FROM products WHERE name = ?', req.params.name);
  res.json({ success: true });
});

// --- Customers API ---
app.get('/api/customers', async (req, res) => {
  const db = await getDb();
  const rows = await db.all('SELECT name FROM customers');
  res.json(rows.map(r => r.name));
});
app.post('/api/customers', async (req, res) => {
  const db = await getDb();
  try {
    await db.run('INSERT INTO customers (name) VALUES (?)', req.body.name);
    res.status(201).json({ success: true });
  } catch (err) {
    res.status(400).json({ error: 'Failed to add customer' });
  }
});
app.delete('/api/customers/:name', async (req, res) => {
  const db = await getDb();
  await db.run('DELETE FROM customers WHERE name = ?', req.params.name);
  res.json({ success: true });
});

// --- Inventory API ---
app.get('/api/inventory', async (req, res) => {
  const db = await getDb();
  const rows = await db.all('SELECT * FROM inventory');
  // parse autoFrom
  const result = rows.map(r => ({
    ...r,
    autoFrom: r.autoFrom ? JSON.parse(r.autoFrom) : undefined
  }));
  res.json(result);
});
app.post('/api/inventory', async (req, res) => {
  const db = await getDb();
  const { id, date, variant, cost, qty, entry, autoFrom } = req.body;
  try {
    const result = await db.run(
      'INSERT INTO inventory (id, date, variant, cost, qty, entry, autoFrom) VALUES (?, ?, ?, ?, ?, ?, ?)',
      id, date, variant, cost, qty, entry, autoFrom ? JSON.stringify(autoFrom) : null
    );
    res.status(201).json({ id: result.lastID });
  } catch (err) {
    res.status(400).json({ error: 'Failed to add inventory' });
  }
});
app.put('/api/inventory/:id', async (req, res) => {
  const db = await getDb();
  const { date, variant, cost, qty, entry, autoFrom } = req.body;
  await db.run(
    'UPDATE inventory SET date = ?, variant = ?, cost = ?, qty = ?, entry = ?, autoFrom = ? WHERE id = ?',
    date, variant, cost, qty, entry, autoFrom ? JSON.stringify(autoFrom) : null, req.params.id
  );
  res.json({ success: true });
});
app.delete('/api/inventory/:id', async (req, res) => {
  const db = await getDb();
  await db.run('DELETE FROM inventory WHERE id = ?', req.params.id);
  res.json({ success: true });
});

app.post('/api/inventory/batch', async (req, res) => {
  const db = await getDb();
  const { entries } = req.body;
  try {
    for (const inv of entries) {
      await db.run(
        'INSERT INTO inventory (id, date, variant, cost, qty, entry, autoFrom) VALUES (?, ?, ?, ?, ?, ?, ?)',
        inv.id, inv.date, inv.variant, inv.cost, inv.qty, inv.entry, inv.autoFrom ? JSON.stringify(inv.autoFrom) : null
      );
    }
    res.status(201).json({ success: true });
  } catch (err) {
    res.status(400).json({ error: 'Failed to add batch inventory' });
  }
});

// --- Sales API ---
app.get('/api/sales', async (req, res) => {
  const db = await getDb();
  const rows = await db.all('SELECT * FROM sales');
  const result = rows.map(r => ({
    ...r,
    inclusives: r.inclusives ? JSON.parse(r.inclusives) : []
  }));
  res.json(result);
});
app.post('/api/sales', async (req, res) => {
  const db = await getDb();
  const { id, date, customer, price, qty, remarks, co, item, inclusives } = req.body;
  try {
    const result = await db.run(
      'INSERT INTO sales (id, date, customer, price, qty, remarks, co, item, inclusives) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      id, date, customer, price, qty, remarks, co, item, inclusives ? JSON.stringify(inclusives) : null
    );
    res.status(201).json({ id: result.lastID });
  } catch (err) {
    res.status(400).json({ error: 'Failed to add sale' });
  }
});
app.put('/api/sales/:id', async (req, res) => {
  const db = await getDb();
  const { date, customer, price, qty, remarks, co, item, inclusives } = req.body;
  await db.run(
    'UPDATE sales SET date = ?, customer = ?, price = ?, qty = ?, remarks = ?, co = ?, item = ?, inclusives = ? WHERE id = ?',
    date, customer, price, qty, remarks, co, item, inclusives ? JSON.stringify(inclusives) : null, req.params.id
  );
  res.json({ success: true });
});
app.delete('/api/sales/:id', async (req, res) => {
  const db = await getDb();
  await db.run('DELETE FROM sales WHERE id = ?', req.params.id);
  res.json({ success: true });
});

// --- Charity API ---
app.get('/api/charity', async (req, res) => {
  const db = await getDb();
  const rows = await db.all('SELECT * FROM charity');
  res.json(rows);
});
app.post('/api/charity', async (req, res) => {
  const db = await getDb();
  const { id, date, beneficiary, cost, qty, item } = req.body;
  try {
    const result = await db.run(
      'INSERT INTO charity (id, date, beneficiary, cost, qty, item) VALUES (?, ?, ?, ?, ?, ?)',
      id, date, beneficiary, cost, qty, item
    );
    res.status(201).json({ id: result.lastID });
  } catch (err) {
    res.status(400).json({ error: 'Failed to add charity' });
  }
});
app.put('/api/charity/:id', async (req, res) => {
  const db = await getDb();
  const { date, beneficiary, cost, qty, item } = req.body;
  await db.run(
    'UPDATE charity SET date = ?, beneficiary = ?, cost = ?, qty = ?, item = ? WHERE id = ?',
    date, beneficiary, cost, qty, item, req.params.id
  );
  res.json({ success: true });
});
app.delete('/api/charity/:id', async (req, res) => {
  const db = await getDb();
  await db.run('DELETE FROM charity WHERE id = ?', req.params.id);
  res.json({ success: true });
});

app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});
