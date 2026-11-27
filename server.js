'use strict';

/**
 * ITKurs sayti uchun kichik server.
 * - statik fayllarni ko'rsatadi
 * - /api/ariza orqali kelgan arizani Telegram kanalga yuboradi
 *
 * Muhit o'zgaruvchilari:
 *   TELEGRAM_BOT_TOKEN  — @BotFather dan olingan bot tokeni (majburiy)
 *   TELEGRAM_CHAT_ID    — kanal ID'si (standart: @ITkurs2)
 *   PORT                — server porti (standart: 3000)
 */

const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');

const ROOT = __dirname;
const PORT = Number(process.env.PORT || 3000);
const TOKEN = process.env.TELEGRAM_BOT_TOKEN || '';
const CHAT_ID = process.env.TELEGRAM_CHAT_ID || '@ITkurs2';
const API_BASE = process.env.TELEGRAM_API_BASE || 'https://api.telegram.org';

const STATIC = {
  '/': ['index.html', 'text/html; charset=utf-8'],
  '/index.html': ['index.html', 'text/html; charset=utf-8'],
  '/styles.css': ['styles.css', 'text/css; charset=utf-8'],
  '/script.js': ['script.js', 'text/javascript; charset=utf-8'],
};

const IMAGES = new Set(['logo it.jpg', 'logo-it-160.jpg', 'logo-it-512.jpg', 'logo kurs.jpg', 'logo.jpg']);

const SINFLAR = new Set(['5-sinf', '6-sinf', '7-sinf', '8-sinf', '9-sinf', '10-sinf', '11-sinf']);

function json(res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(JSON.stringify(data));
}

function httpError(message, status) {
  const error = new Error(message);
  error.status = status;
  return error;
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[char]);
}

function validate(data) {
  const text = (key, max) => typeof data?.[key] === 'string' ? data[key].trim().slice(0, max + 1) : '';

  const ism = text('ism', 100);
  const telefon = text('telefon', 30);
  const maktab = text('maktab', 120);
  const sinf = text('sinf', 20);
  const izoh = text('izoh', 1000);

  if (ism.length < 2 || ism.length > 100) return null;
  if (!/^\+?[\d\s()\-]{7,30}$/.test(telefon) || telefon.replace(/\D/g, '').length < 7) return null;
  if (maktab.length < 2 || maktab.length > 120) return null;
  if (!SINFLAR.has(sinf)) return null;
  if (izoh.length > 1000) return null;

  return { ism, telefon, maktab, sinf, izoh };
}

function buildMessage(a) {
  const lines = [
    '🆕 <b>Yangi ariza — IT kursi</b>',
    '👨‍🏫 Shanazarov Qiyas bilan',
    '',
    '👤 Ism: ' + escapeHtml(a.ism),
    '📞 Telefon: ' + escapeHtml(a.telefon),
    '🏫 Maktab: ' + escapeHtml(a.maktab),
    '🎓 Sinf: ' + escapeHtml(a.sinf),
  ];
  if (a.izoh) lines.push('💬 Xabar: ' + escapeHtml(a.izoh));
  lines.push('', '🕒 Vaqt: ' + new Date().toISOString());
  return lines.join('\n');
}

function readJson(req, limit = 10000) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];

    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > limit) {
        reject(httpError("So'rov juda katta.", 413));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')));
      } catch {
        reject(httpError("Noto'g'ri ma'lumot formati.", 400));
      }
    });
    req.on('error', reject);
  });
}

const requests = new Map();
function checkLimit(ip) {
  const now = Date.now();
  const entry = requests.get(ip);
  if (!entry || now > entry.resetAt) {
    requests.set(ip, { count: 1, resetAt: now + 60_000 });
    return;
  }
  entry.count += 1;
  if (entry.count > 5) throw httpError('Juda ko\'p so\'rov yuborildi. Biroz kutib turing.', 429);
}

async function sendToTelegram(ariza) {
  if (!TOKEN) {
    throw httpError("TELEGRAM_BOT_TOKEN o'rnatilmagan. server.js ni ishga tushirishdan oldin tokenni belgilang.", 503);
  }

  const response = await fetch(`${API_BASE}/bot${TOKEN}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: CHAT_ID,
      text: buildMessage(ariza),
      parse_mode: 'HTML',
      disable_web_page_preview: true,
    }),
  });

  const result = await response.json().catch(() => ({}));
  if (!response.ok || result.ok !== true) {
    throw httpError("Telegramga yuborish muvaffaqiyatsiz: " + (result.description || response.status), 502);
  }
  return result;
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);

    if (req.method === 'POST' && url.pathname === '/api/ariza') {
      checkLimit(req.socket.remoteAddress || 'unknown');
      const ariza = validate(await readJson(req));
      if (!ariza) throw httpError("Maydonlarni to'g'ri to'ldiring.", 400);
      await sendToTelegram(ariza);
      json(res, 200, { ok: true, message: 'Ariza Telegram kanalga yuborildi.' });
      return;
    }

    if (req.method !== 'GET' && req.method !== 'HEAD') {
      json(res, 405, { ok: false, message: 'Usul qo\'llab-quvvatlanmaydi.' });
      return;
    }

    if (url.pathname.startsWith('/img/')) {
      const name = decodeURIComponent(url.pathname.slice('/img/'.length));
      if (!IMAGES.has(name) || name.includes('/') || name.includes('\\')) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Rasm topilmadi');
        return;
      }
      const content = await fs.readFile(path.join(ROOT, 'img', name));
      res.writeHead(200, { 'Content-Type': 'image/jpeg', 'Cache-Control': 'public, max-age=86400' });
      res.end(req.method === 'HEAD' ? undefined : content);
      return;
    }

    const file = STATIC[url.pathname];
    if (!file) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Sahifa topilmadi');
      return;
    }

    const content = await fs.readFile(path.join(ROOT, file[0]));
    res.writeHead(200, { 'Content-Type': file[1], 'Cache-Control': 'no-cache' });
    res.end(req.method === 'HEAD' ? undefined : content);
  } catch (error) {
    if (!res.headersSent) {
      json(res, error.status || 500, {
        ok: false,
        message: error.status ? error.message : 'Server xatoligi. Keyinroq qayta urining.',
      });
    } else {
      res.end();
    }
    if (!error.status) console.error(error);
  }
});

if (require.main === module) {
  server.listen(PORT, () => {
    console.log(`ITKurs sayti: http://localhost:${PORT}`);
    console.log(`Telegram kanal: ${CHAT_ID}`);
    console.log(TOKEN ? 'Bot tokeni topildi.' : "DIQQAT: TELEGRAM_BOT_TOKEN o'rnatilmagan — arizalar yuborilmaydi.");
  });
}

module.exports = { server, validate, buildMessage, escapeHtml };
