// Call-back form handler (replaces Netlify Forms after the move to Vercel).
// Emails each request to Riya through Resend. Needs RESEND_API_KEY in the
// Vercel project's environment variables. If the key is missing or Resend
// fails, it answers with an error and app.js shows the email/WhatsApp fallback.

const TO = process.env.FORM_TO || 'riya@newvora.in';
const FROM = process.env.FORM_FROM || 'Newvora website <website@newvora.in>';
const FIELDS = [
  ['name', 'Name'],
  ['phone', 'Phone / WhatsApp'],
  ['business', 'Business'],
  ['preferred_way', 'Preferred way'],
  ['best_time', 'Best time'],
  ['email', 'Email'],
  ['message', 'Message'],
  ['page', 'Page']
];

function clean(v, max) {
  return String(v == null ? '' : v).replace(/\r/g, '').trim().slice(0, max || 500);
}

function esc(s) {
  return s.replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}

async function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  let raw = typeof req.body === 'string' ? req.body : '';
  if (!raw) {
    raw = await new Promise(function (resolve) {
      let data = '';
      req.on('data', function (c) { data += c; if (data.length > 20000) req.destroy(); });
      req.on('end', function () { resolve(data); });
      req.on('error', function () { resolve(''); });
    });
  }
  const type = String(req.headers['content-type'] || '');
  if (type.indexOf('application/json') === 0) {
    try { return JSON.parse(raw); } catch (_) { return {}; }
  }
  return Object.fromEntries(new URLSearchParams(raw));
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  const body = await readBody(req);

  // Honeypot: bots fill the hidden field. Pretend success, send nothing.
  if (clean(body['bot-field'])) return res.status(200).json({ ok: true });

  const data = {};
  FIELDS.forEach(function (f) { data[f[0]] = clean(body[f[0]], f[0] === 'message' ? 3000 : 200); });

  if (!data.name || !data.phone) {
    return res.status(400).json({ ok: false, error: 'Name and phone are required' });
  }

  const key = process.env.RESEND_API_KEY;
  if (!key) return res.status(503).json({ ok: false, error: 'Form email is not set up yet' });

  const rows = FIELDS.filter(function (f) { return data[f[0]]; });
  const text = 'New call back request from newvora.in\n\n' +
    rows.map(function (f) { return f[1] + ': ' + data[f[0]]; }).join('\n');
  const html = '<p>New call back request from newvora.in</p><table cellpadding="6" style="border-collapse:collapse">' +
    rows.map(function (f) {
      return '<tr><td style="color:#555"><b>' + f[1] + '</b></td><td>' + esc(data[f[0]]).replace(/\n/g, '<br>') + '</td></tr>';
    }).join('') + '</table>';

  const payload = {
    from: FROM,
    to: [TO],
    subject: 'Call back request: ' + data.name + (data.business ? ' (' + data.business + ')' : ''),
    text: text,
    html: html
  };
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) payload.reply_to = data.email;

  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!r.ok) {
      console.error('Resend error', r.status, (await r.text()).slice(0, 300));
      return res.status(502).json({ ok: false, error: 'Email could not be sent' });
    }
    return res.status(200).json({ ok: true });
  } catch (e) {
    console.error('Resend request failed', e && e.message);
    return res.status(502).json({ ok: false, error: 'Email could not be sent' });
  }
};
