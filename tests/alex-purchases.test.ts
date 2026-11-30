import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { handleAlexPurchases } from '../lib/alex-purchases-api';
import type { HomesD1 } from '../lib/property-ops/storage';

function fixture() {
  const raw = new DatabaseSync(':memory:');
  raw.exec(`PRAGMA foreign_keys=ON; CREATE TABLE homes(id TEXT PRIMARY KEY);
    INSERT INTO homes VALUES ('home_lh2'),('home_lh3');
    CREATE TABLE homes_audit_events(id TEXT PRIMARY KEY,home_id TEXT,action TEXT,entity_type TEXT,entity_id TEXT,admin_session_id TEXT,detail_json TEXT,created_at TEXT);`);
  for (const file of ['0020_home_purchases.sql','0021_make_purchase_property_optional.sql','0022_unknown_purchase_amounts_and_smart_locks.sql','0044_alex_purchase_receipts.sql']) raw.exec(readFileSync(new URL('../migrations/' + file, import.meta.url), 'utf8'));
  const statement = (sql: string, values: unknown[] = []) => ({
    bind: (...args: unknown[]) => statement(sql, args),
    first: async () => raw.prepare(sql).get(...values as never[]) ?? null,
    all: async () => ({ success: true, results: raw.prepare(sql).all(...values as never[]) }),
    run: async () => ({ success: true, meta: raw.prepare(sql).run(...values as never[]) }),
    execute: () => raw.prepare(sql).run(...values as never[])
  });
  const db = { prepare: statement, batch: async (rows: ReturnType<typeof statement>[]) => {
    raw.exec('BEGIN');
    try { const results = rows.map(row => ({ success: true, meta: row.execute() })); raw.exec('COMMIT'); return results; }
    catch (error) { raw.exec('ROLLBACK'); throw error; }
  }} as unknown as HomesD1;
  const env = { DB: db, ALEX_PURCHASES_TOKEN: 'test-purchase-token-'.repeat(3) };
  const key = 'task_11111111-1111-4111-8111-111111111111:receipt_1';
  const call = (method = 'POST', body?: unknown, token = env.ALEX_PURCHASES_TOKEN, query = '', requestKey = key) => handleAlexPurchases(new Request('https://famous.land/api/alex/purchases' + query, {
    method, headers: { authorization: `Bearer ${token}`, 'idempotency-key': requestKey }, ...(body ? { body: JSON.stringify(body) } : {})
  }), env);
  return { raw, env, call };
}
const purchase = { itemName: 'Cleaning supplies', vendorName: 'Market Basket', category: 'supplies', purchaseDate: '2026-09-12', quantity: 1, totalCents: 8000 };

test('purchase service authenticates separately, creates once and reads the real ledger', async t => {
  const f = fixture(); t.after(() => f.raw.close());
  assert.equal((await f.call('POST', purchase, 'house-read-only-token')).status, 401);
  assert.equal((await f.call('PATCH', purchase)).status, 405);
  assert.equal((await f.call('POST', { ...purchase, id: 'existing-record' })).status, 400);
  assert.equal((await f.call('POST', { ...purchase, totalCents: -1 })).status, 400);
  assert.equal((await f.call('POST', { ...purchase, purchaseDate: '2026-02-30' })).status, 400);
  assert.equal((await f.call('POST', { ...purchase, homeId: 'missing-house' })).status, 400);
  const created = await f.call('POST', purchase);
  assert.equal(created.status, 201);
  const saved = await created.json();
  assert.equal(saved.purchase.totalCents, 8000);
  assert.equal(saved.purchase.homeId, undefined);
  const read = await (await f.call('GET', undefined, undefined, '?id=' + saved.purchase.id)).json();
  assert.equal(read.purchase.itemName, purchase.itemName);
  assert.deepEqual(await (await f.call('POST', purchase)).json(), saved);
  assert.equal((await f.call('POST', { ...purchase, totalCents: 9000 })).status, 409);
  assert.equal(f.raw.prepare('SELECT count(*) AS n FROM homes_audit_events').get()?.n, 1);
  const list = await (await f.call('GET', undefined, undefined, '?year=2026')).json();
  assert.equal(list.purchases.length, 1);
  assert.equal(list.nextOffset, null);
  // Owner editing or deleting the original row does not authorize a replay.
  f.raw.prepare('DELETE FROM home_purchases WHERE id = ?').run(saved.purchase.id);
  assert.deepEqual(await (await f.call('POST', purchase)).json(), saved);
  assert.equal((await f.call('GET', undefined, undefined, '?id=' + saved.purchase.id)).status, 404);
});

test('racing purchase requests share an immutable receipt and only one audit entry', async t => {
  const f = fixture(); t.after(() => f.raw.close());
  const results = await Promise.all([f.call('POST', purchase), f.call('POST', purchase), f.call('POST', { ...purchase, totalCents: 9000 })]);
  assert.deepEqual(results.map(result => result.status).sort(), [200,201,409]);
  assert.equal(f.raw.prepare('SELECT count(*) AS n FROM alex_purchase_receipts').get()?.n, 1);
  assert.equal(f.raw.prepare('SELECT count(*) AS n FROM homes_audit_events').get()?.n, 1);
});

test('a failed purchase insert rolls back its receipt and audit instead of hiding a partial write', async t => {
  const f = fixture(); t.after(() => f.raw.close());
  f.raw.exec("CREATE TRIGGER test_purchase_failure BEFORE INSERT ON home_purchases BEGIN SELECT RAISE(ABORT, 'simulated storage failure'); END;");
  await assert.rejects(f.call('POST', purchase), /simulated storage failure/);
  assert.equal(f.raw.prepare('SELECT count(*) AS n FROM alex_purchase_receipts').get()?.n, 0);
  assert.equal(f.raw.prepare('SELECT count(*) AS n FROM homes_audit_events').get()?.n, 0);
  f.raw.exec('DROP TRIGGER test_purchase_failure');
  assert.equal((await f.call('POST', purchase)).status, 201);
});
