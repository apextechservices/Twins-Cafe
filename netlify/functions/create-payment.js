/*
 * POST /api/create-payment
 * Creates a Paymob payment "intention" and returns the Unified Checkout URL.
 *
 * Security: the browser only sends item ids, sizes and quantities. Prices are
 * recomputed here from js/menu.js, so a customer can't change what they pay.
 *
 * Required environment variables (Netlify → Site settings → Environment):
 *   PAYMOB_SECRET_KEY        Paymob dashboard → Settings → Account info → Secret key
 *   PAYMOB_PUBLIC_KEY        Paymob dashboard → Settings → Account info → Public key
 *   PAYMOB_CARD_INTEGRATION  Integration ID for online card payments
 *   PAYMOB_WALLET_INTEGRATION (optional) Integration ID for mobile wallets
 *   PAYMOB_NOTIFICATION_URL  (optional) your webhook URL for transaction callbacks
 *   PAYMOB_BASE_URL          (optional) defaults to https://accept.paymob.com
 */
const MENU = require('../../js/menu.js');

const ONLINE_BRANCHES = ['nasr-city', 'craft-zone', 'agouza', 'alexandria']; // keep in sync with js/config.js
const ITEMS = Object.fromEntries(MENU.ITEMS.map((i) => [i.id, i]));

function priceOf(item, size) {
  if (item.sizes) {
    const s = item.sizes.find((x) => x.k === size) || item.sizes[0];
    return s.p;
  }
  return item.price;
}

function json(status, body) {
  return { statusCode: status, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) };
}

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return json(405, { error: 'method_not_allowed' });

  const { PAYMOB_SECRET_KEY, PAYMOB_PUBLIC_KEY, PAYMOB_CARD_INTEGRATION, PAYMOB_WALLET_INTEGRATION, PAYMOB_NOTIFICATION_URL } = process.env;
  const BASE = process.env.PAYMOB_BASE_URL || 'https://accept.paymob.com';
  if (!PAYMOB_SECRET_KEY || !PAYMOB_PUBLIC_KEY || !PAYMOB_CARD_INTEGRATION) return json(503, { error: 'payments_not_configured' });

  let body;
  try { body = JSON.parse(event.body || '{}'); } catch { return json(400, { error: 'bad_json' }); }

  const { ref, branchId, method, items, customer = {}, returnUrl } = body;
  if (!ONLINE_BRANCHES.includes(branchId)) return json(400, { error: 'branch_not_online' });
  if (!Array.isArray(items) || !items.length || items.length > 60) return json(400, { error: 'bad_items' });
  if (!customer.name || !customer.phone) return json(400, { error: 'missing_customer' });

  // Re-price from the trusted menu
  const lines = [];
  for (const raw of items) {
    const item = ITEMS[raw.id];
    const qty = Math.max(1, Math.min(50, parseInt(raw.qty, 10) || 1));
    if (!item || (item.price === null && !item.sizes)) return json(400, { error: 'unknown_item', id: raw.id });
    const unit = priceOf(item, raw.size);
    lines.push({
      name: (item.en + (raw.size && item.sizes && item.sizes.length > 1 ? ` (${raw.size.toUpperCase()})` : '')).slice(0, 50),
      amount: unit * 100,               // piasters, per unit
      description: String(raw.opts || item.en).slice(0, 255) || item.en,
      quantity: qty
    });
  }
  const amount = lines.reduce((s, l) => s + l.amount * l.quantity, 0);

  const integrations = [Number(PAYMOB_CARD_INTEGRATION)];
  if (method === 'wallet' && PAYMOB_WALLET_INTEGRATION) integrations.unshift(Number(PAYMOB_WALLET_INTEGRATION));

  const [first, ...rest] = String(customer.name).trim().split(/\s+/);
  const safeReturn = typeof returnUrl === 'string' && /^https:\/\//.test(returnUrl) ? returnUrl : undefined;

  const payload = {
    amount,
    currency: 'EGP',
    payment_methods: integrations,
    items: lines,
    billing_data: {
      first_name: first || 'Guest',
      last_name: rest.join(' ') || 'Twins',
      phone_number: String(customer.phone).slice(0, 20),
      email: customer.email || 'orders@twins.example',   // Paymob requires an email; replace with the shop's
      street: customer.address || 'NA', building: 'NA', apartment: 'NA', floor: 'NA',
      city: 'Cairo', country: 'EG', state: 'NA', postal_code: 'NA'
    },
    special_reference: `${String(ref || '').slice(0, 20)}-${Date.now()}`,
    extras: { ref, branchId },
    ...(PAYMOB_NOTIFICATION_URL ? { notification_url: PAYMOB_NOTIFICATION_URL } : {}),
    ...(safeReturn ? { redirection_url: `${safeReturn}?payment=return&ref=${encodeURIComponent(ref || '')}` } : {})
  };

  try {
    const res = await fetch(`${BASE}/v1/intention/`, {
      method: 'POST',
      headers: { Authorization: `Token ${PAYMOB_SECRET_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (!res.ok || !data.client_secret) {
      console.error('Paymob intention failed', res.status, data);
      return json(502, { error: 'paymob_error' });
    }
    const url = `${BASE}/unifiedcheckout/?publicKey=${encodeURIComponent(PAYMOB_PUBLIC_KEY)}&clientSecret=${encodeURIComponent(data.client_secret)}`;
    return json(200, { url, amount: amount / 100 });
  } catch (err) {
    console.error('Paymob request error', err);
    return json(502, { error: 'paymob_unreachable' });
  }
};
