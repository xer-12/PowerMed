import { parse } from 'csv-parse/sync';
import { getDb } from './database.js';

function clean(str) {
  if (!str) return '';
  return str.trim();
}

function parseNum(str) {
  if (!str) return 0;
  return parseFloat(str.replace(/,/g, '').trim());
}

function parseDate(d) {
  if (!d) return '';
  const parts = d.split('/');
  if (parts.length !== 3) return d;
  let [m, day, y] = parts;
  if (!y) return d;
  return `${y}-${m.padStart(2, '0')}-${day.padStart(2, '0')}`;
}

async function run() {
  const db = await getDb();
  
  console.log("Fetching CSV from Google Sheets...");
  const res = await fetch("https://docs.google.com/spreadsheets/d/19dQbGe812FXx5FcclReuvk-kN746IhLEAx_oa75B6xU/export?format=csv&gid=2126110896");
  const text = await res.text();
  
  console.log("Parsing CSV...");
  const records = parse(text, { skip_empty_lines: true });
  
  console.log("Clearing existing data...");
  await db.exec('DELETE FROM sales; DELETE FROM inventory; DELETE FROM charity; DELETE FROM products; DELETE FROM customers;');
  
  let nextId = Date.now();
  
  const productsSet = new Set([
    "Semaglutide-10mg","Tirzepatide-10mg","Bac Water-10ml","Sterile Water-50ml",
    "Syringe-1cc/ml","Mots-C-10mg","Tirzepatide-30mg","Retatrutide-10mg",
    "Retatrutide-30mg","BG-70","Needles-4mm","Peptides Pen","GHK-cu-100mg",
    "Carton Box","Plastic Box","BPC157-5mg"
  ]);
  const customersSet = new Set([
    "Alda","Abner","Angel","Anton Mauricio","Candy","Che Soler","Daisy",
    "Errol","Jason","Jasmar","Juan","Liza","Maria","Mark","Melody","Micca",
    "Pepo Nunez","Rita","Sofia","Teddy","Yano"
  ]);
  
  let importedInv = 0, importedChar = 0, importedSales = 0;

  for (let i = 16; i < records.length; i++) {
    const row = records[i];
    if (row.length < 23) continue;
    
    // Inventory
    const invDate = parseDate(clean(row[0]));
    if (invDate && invDate !== '-') {
      const invVariant = clean(row[1]);
      const invCost = parseNum(row[2]);
      const invQty = parseNum(row[3]);
      const invEntry = clean(row[5]);
      if (invVariant && invVariant !== '-') {
        productsSet.add(invVariant);
        await db.run('INSERT INTO inventory (id, date, variant, cost, qty, entry) VALUES (?, ?, ?, ?, ?, ?)',
          ++nextId, invDate, invVariant, invCost, invQty, invEntry);
        importedInv++;
      }
    }
    
    // Charity
    const chDate = parseDate(clean(row[8]));
    if (chDate && chDate !== '-') {
      const chBen = clean(row[9]);
      const chCost = parseNum(row[10]);
      const chQty = parseNum(row[11]);
      const chItem = clean(row[13]);
      
      if (chItem && chItem !== '-') {
        productsSet.add(chItem);
        const chId = ++nextId;
        await db.run('INSERT INTO charity (id, date, beneficiary, cost, qty, item) VALUES (?, ?, ?, ?, ?, ?)',
          chId, chDate, chBen, chCost, chQty, chItem);
        
        await db.run('INSERT INTO inventory (id, date, variant, cost, qty, entry, autoFrom) VALUES (?, ?, ?, ?, ?, ?, ?)',
          ++nextId, chDate, chItem, chCost, chQty, "Out", JSON.stringify({ type: 'charity', id: chId }));
        importedChar++;
      }
    }
    
    // Sales
    const slDate = parseDate(clean(row[15]));
    if (slDate && slDate !== '-') {
      const slCust = clean(row[16]);
      const slPrice = parseNum(row[17]);
      const slQty = parseNum(row[18]);
      const slRem = clean(row[20]);
      const slCo = clean(row[21]);
      const slItem = clean(row[22]);
      
      if (slItem && slItem !== '-') {
        customersSet.add(slCust);
        productsSet.add(slItem);
        const slId = ++nextId;
        await db.run('INSERT INTO sales (id, date, customer, price, qty, remarks, co, item) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
          slId, slDate, slCust, slPrice, slQty, slRem, slCo, slItem);
        
        const costRow = await db.get('SELECT cost FROM inventory WHERE variant = ? AND entry = "In" ORDER BY date DESC LIMIT 1', slItem);
        const cost = costRow ? costRow.cost : 0;
        
        await db.run('INSERT INTO inventory (id, date, variant, cost, qty, entry, autoFrom) VALUES (?, ?, ?, ?, ?, ?, ?)',
          ++nextId, slDate, slItem, cost, slQty, "Out", JSON.stringify({ type: 'sale', id: slId }));
        importedSales++;
      }
    }
  }
  
  for (const p of productsSet) {
    if (p) await db.run('INSERT OR IGNORE INTO products (name) VALUES (?)', p);
  }
  for (const c of customersSet) {
    if (c) await db.run('INSERT OR IGNORE INTO customers (name) VALUES (?)', c);
  }
  
  console.log(`Import Complete! Imported ${importedInv} Inventory entries, ${importedChar} Charity entries, ${importedSales} Sales.`);
}

run().catch(console.error);
