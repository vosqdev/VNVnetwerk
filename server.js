import express from 'express';
import { existsSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DIST = join(__dirname, 'dist');
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

const ALLOWED_DISCIPLINES = new Set([
  'Ontwerp en advies',
  'Bouw en ontwikkeling',
  'Beheer en belegging',
  'Makelaardij en financiering',
  'Corporaties en gemeenten',
  'Juridische dienstverlening',
  'Anders',
  'Design & consultancy',
  'Construction & development',
  'Management & investment',
  'Brokerage & financing',
  'Housing associations & municipalities',
  'Legal services',
  'Other',
]);

const ALLOWED_TYPES = new Set([
  'Introducé bij een bijeenkomst',
  'Een vraag aan het bestuur over / voor de VNV',
  'Vraag over het lidmaatschap',
  'Join an event as a guest',
  'A question for the board about / for VNV',
  'Question about membership',
]);

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[0-9+\-()\s]{6,30}$/;

const submissions = [];
const MAX_SUBMISSIONS = 200;

const rateWindowMs = 15 * 60 * 1000;
const maxRequestsPerWindow = 10;
const ipRequests = new Map();

function isRateLimited(ip) {
  const now = Date.now();
  const timestamps = (ipRequests.get(ip) || []).filter((ts) => now - ts < rateWindowMs);
  if (timestamps.length >= maxRequestsPerWindow) {
    ipRequests.set(ip, timestamps);
    return true;
  }
  timestamps.push(now);
  ipRequests.set(ip, timestamps);
  if (ipRequests.size > 1000) {
    for (const [key, list] of ipRequests.entries()) {
      if (list.every((ts) => now - ts >= rateWindowMs)) {
        ipRequests.delete(key);
      }
    }
  }
  return false;
}

function cleanString(value, maxLen) {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(express.json({ limit: '16kb' }));

app.post('/api/kennismaking', (req, res) => {
  const clientIp = req.ip || 'unknown';
  if (isRateLimited(clientIp)) {
    return res.status(429).json({
      ok: false,
      error: 'Te veel aanvragen achter elkaar. Probeer het over enkele minuten opnieuw.',
    });
  }

  const body = req.body && typeof req.body === 'object' ? req.body : {};

  // Honeypot anti-spam check
  if (typeof body.website === 'string' && body.website.trim().length > 0) {
    return res.status(200).json({
      ok: true,
      naam: 'Bezoeker',
      organisatie: '',
      type: 'Kennismaking',
    });
  }

  const naam = cleanString(body.naam, 100);
  const organisatie = cleanString(body.organisatie, 120);
  const functie = cleanString(body.functie, 100);
  const discipline = cleanString(body.discipline, 80);
  const email = cleanString(body.email, 150).toLowerCase();
  const telefoon = cleanString(body.telefoon, 30);
  const type = cleanString(body.type, 80);
  const bericht = cleanString(body.bericht, 1500);

  if (!naam || !organisatie || !functie || !discipline || !email || !bericht) {
    return res.status(400).json({
      ok: false,
      error: 'Vul alle verplichte velden in.',
    });
  }

  if (!EMAIL_RE.test(email)) {
    return res.status(400).json({
      ok: false,
      error: 'Vul een geldig e-mailadres in.',
    });
  }

  if (telefoon && !PHONE_RE.test(telefoon)) {
    return res.status(400).json({
      ok: false,
      error: 'Vul een geldig telefoonnummer in.',
    });
  }

  if (!ALLOWED_DISCIPLINES.has(discipline)) {
    return res.status(400).json({
      ok: false,
      error: 'Kies een geldig vakgebied uit de lijst.',
    });
  }

  if (!ALLOWED_TYPES.has(type)) {
    return res.status(400).json({
      ok: false,
      error: 'Kies een geldige kennismakingsoptie.',
    });
  }

  const entry = {
    id: randomUUID(),
    createdAt: new Date().toISOString(),
    naam,
    organisatie,
    functie,
    discipline,
    email,
    telefoon,
    type,
    bericht,
  };

  submissions.push(entry);
  if (submissions.length > MAX_SUBMISSIONS) {
    submissions.shift();
  }

  return res.status(201).json({
    ok: true,
    id: entry.id,
    naam: entry.naam,
    organisatie: entry.organisatie,
    type: entry.type,
  });
});

app.get('/favicon.ico', (_req, res) => {
  const iconPath = join(DIST, 'assets', 'aistudio', 'logo-vnv-3_84144dd7.png');
  if (existsSync(iconPath)) {
    res.type('image/png');
    return res.sendFile(iconPath);
  }
  return res.status(204).end();
});

app.get('/', (_req, res) => {
  const indexPath = join(DIST, 'index.html');
  if (existsSync(indexPath)) {
    return res.sendFile(indexPath);
  }
  return res.status(404).send('Not found');
});

app.get('/index.html', (_req, res) => {
  return res.redirect(302, '/');
});

app.get('/en', (req, res) => {
  if (req.path === '/en') {
    return res.redirect(301, '/en/');
  }
  const enIndexPath = join(DIST, 'en', 'index.html');
  if (existsSync(enIndexPath)) {
    return res.sendFile(enIndexPath);
  }
  return res.redirect(302, '/');
});

app.get('/en/index.html', (_req, res) => {
  return res.redirect(302, '/en/');
});

app.use(
  '/assets',
  express.static(join(DIST, 'assets'), {
    maxAge: '7d',
  })
);

app.use(
  '/media',
  express.static(join(DIST, 'media'), {
    maxAge: '7d',
  })
);

app.use(
  express.static(DIST, {
    extensions: ['html'],
    index: 'index.html',
  })
);

app.use((_req, res) => {
  return res.redirect(302, '/');
});

app.listen(PORT, HOST, () => {
  console.log(`Vastgoed Netwerk Veluwe listening on http://${HOST}:${PORT}`);
});
