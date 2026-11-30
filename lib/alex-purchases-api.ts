import { normalizePurchase, purchaseFromRow } from './property-ops/purchases';
import type { HomesD1 } from './property-ops/storage';
import type { HomePurchaseInput } from './property-ops/types';

type Environment = { ALEX_PURCHASES_TOKEN?: string; ALEX_HOUSE_STATUS_TOKEN?: string; DB?: HomesD1; famous_land_quest?: HomesD1 };
const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { 'cache-control': 'private, no-store' } });
const digest = async (text: string) => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))), byte => byte.toString(16).padStart(2, '0')).join('');
const fields = new Set(['homeId','itemName','description','sku','category','vendorName','vendorUrl','vendorOrderNumber','receiptUrl','purchaseDate','quantity','totalCents','salesTaxCents','shippingCents','notes']);

// Separate credential from the read-only house feed. This records purchases
// already made; it cannot buy anything, edit old rows or delete purchases.
export async function handleAlexPurchases(request: Request, env: Environment): Promise<Response> {
  const token = env.ALEX_PURCHASES_TOKEN;
  const supplied = request.headers.get('authorization')?.match(/^Bearer (\S+)$/)?.[1];
  if (!token || token.length < 32 || token === env.ALEX_HOUSE_STATUS_TOKEN || !supplied || await digest(supplied) !== await digest(token)) return json({ error: 'unauthorized' }, 401);
  const db = env.DB ?? env.famous_land_quest;
  if (!db?.batch) return json({ error: 'purchase_storage_unavailable' }, 503);
  const url = new URL(request.url);
  if (request.method === 'GET') {
    const id = url.searchParams.get('id');
    if (id) {
      if (!/^[A-Za-z0-9_-]{1,100}$/.test(id)) return json({ error: 'invalid_id' }, 400);
      const row = await db.prepare('SELECT * FROM home_purchases WHERE id = ?').bind(id).first();
      return row ? json({ purchase: purchaseFromRow(row as Parameters<typeof purchaseFromRow>[0]) }) : json({ error: 'not_found' }, 404);
    }
    const year = url.searchParams.get('year'), offset = Number(url.searchParams.get('offset') ?? 0);
    if (!year || !/^20\d{2}$/.test(year) || !Number.isSafeInteger(offset) || offset < 0 || offset > 1000000) return json({ error: 'year_and_valid_offset_required' }, 400);
    const rows = await db.prepare('SELECT * FROM home_purchases WHERE purchase_date >= ? AND purchase_date < ? ORDER BY purchase_date DESC, id LIMIT 101 OFFSET ?')
      .bind(`${year}-01-01`, `${Number(year) + 1}-01-01`, offset).all();
    if (!rows.success) return json({ error: 'purchase_query_failed' }, 503);
    return json({ purchases: (rows.results ?? []).slice(0,100).map(row => purchaseFromRow(row as Parameters<typeof purchaseFromRow>[0])), nextOffset: (rows.results?.length ?? 0) > 100 ? offset + 100 : null });
  }
  if (request.method !== 'POST') return json({ error: 'method_not_allowed' }, 405);
  const key = request.headers.get('idempotency-key');
  if (!key || !/^task_[0-9a-f-]{36}:[A-Za-z0-9_-]{1,64}$/.test(key)) return json({ error: 'task_reference_required' }, 400);
  let purchase;
  try {
    const reader = request.body?.getReader();
    if (!reader) throw new Error('missing_body');
    let size = 0, raw = ''; const decoder = new TextDecoder();
    for (;;) {
      const { done, value } = await reader.read(); if (done) break;
      size += value.byteLength;
      if (size > 32000) { await reader.cancel(); return json({ error: 'too_large' }, 413); }
      raw += decoder.decode(value, { stream: true });
    }
    const input = JSON.parse(raw + decoder.decode());
    if (!input || typeof input !== 'object' || Array.isArray(input) || Object.keys(input).some(key => !fields.has(key))) throw new Error('invalid_purchase');
    purchase = normalizePurchase(input as HomePurchaseInput);
    purchase.id = `alex_purchase_${(await digest(key)).slice(0,32)}`;
    if (purchase.homeId && !(await db.prepare('SELECT id FROM homes WHERE id = ?').bind(purchase.homeId).first())) throw new Error('unknown_property');
  } catch { return json({ error: 'invalid_purchase' }, 400); }
  const { createdAt, updatedAt: _updatedAt, ...content } = purchase;
  const hash = await digest(JSON.stringify(content));
  const saved = await db.prepare('SELECT request_hash, response_json FROM alex_purchase_receipts WHERE request_id = ?').bind(key).first<{request_hash: string; response_json: string}>();
  if (saved) return saved.request_hash === hash ? json(JSON.parse(saved.response_json)) : json({ error: 'request_conflict' }, 409);
  const response = { purchase, source: 'Famous Land purchase ledger' };
  // D1 batches are transactional. A duplicate create never touches an existing
  // purchase; the immutable receipt distinguishes retries from changed requests.
  await db.batch([
    db.prepare('INSERT INTO alex_purchase_receipts (request_id, request_hash, purchase_id, response_json, created_at) VALUES (?, ?, ?, ?, ?) ON CONFLICT(request_id) DO NOTHING')
      .bind(key, hash, purchase.id, JSON.stringify(response), createdAt),
    db.prepare(`INSERT INTO home_purchases (id,home_id,item_name,description,sku,category,vendor_name,vendor_url,vendor_order_number,receipt_url,purchase_date,quantity,total_cents,sales_tax_cents,shipping_cents,notes,created_at,updated_at)
      SELECT ?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,? WHERE changes() = 1`)
      .bind(purchase.id,purchase.homeId ?? null,purchase.itemName,purchase.description ?? null,purchase.sku ?? null,purchase.category,purchase.vendorName,purchase.vendorUrl ?? null,purchase.vendorOrderNumber ?? null,purchase.receiptUrl ?? null,purchase.purchaseDate,purchase.quantity,purchase.totalCents ?? null,purchase.salesTaxCents ?? null,purchase.shippingCents ?? null,purchase.notes ?? null,createdAt,createdAt),
    db.prepare(`INSERT INTO homes_audit_events (id,home_id,action,entity_type,entity_id,admin_session_id,detail_json,created_at)
      SELECT ?,?,'purchase.create','home_purchase',?,NULL,?,? WHERE changes() = 1`)
      .bind(crypto.randomUUID(),purchase.homeId ?? null,purchase.id,JSON.stringify({ actor: 'alex', requestId: key, totalCents: purchase.totalCents }),createdAt)
  ]);
  const receipt = await db.prepare('SELECT request_hash, response_json FROM alex_purchase_receipts WHERE request_id = ?').bind(key).first<{request_hash: string; response_json: string}>();
  return receipt?.request_hash === hash ? json(JSON.parse(receipt.response_json), 201) : json({ error: 'request_conflict' }, 409);
}
