import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { stripTypeScriptTypes } from 'node:module';
import {
  SKILLS,
  addEvent,
  createProfile,
  dailyPlan,
  emptyFamily,
  localDate,
  parseFamily,
  recallReport,
  report,
  uid,
  vocabularyEvidence,
} from '../src/learning.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

function loadCatalog() {
  const clean = relPath =>
    stripTypeScriptTypes(fs.readFileSync(path.join(ROOT, relPath), 'utf8'))
      .replace(/^import .*;\s*$/gm, '')
      .replace(/\bexport /g, '');
  const { ITEMS } = new Function('require', clean('src/data.ts') + '; return { ITEMS };')(() => 1);
  const { CATEGORY_NAMES, lesson } = new Function(
    'ITEMS',
    clean('src/content.ts') + '; return { CATEGORY_NAMES, lesson };'
  )(ITEMS);
  return { ITEMS, CATEGORY_NAMES, lesson };
}

const { ITEMS, CATEGORY_NAMES, lesson } = loadCatalog();
const ITEM_NAMES = ITEMS.map(i => i.name);

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.ico': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ttf': 'font/ttf',
  '.mp3': 'audio/mpeg',
};

export function createBackendServer({
  dataFile = path.join(ROOT, 'data', 'family.json'),
  distDir = path.join(ROOT, 'dist'),
} = {}) {
  function readStored() {
    try {
      if (!fs.existsSync(dataFile)) {
        return { family: emptyFamily(), updatedAt: null, initialized: false };
      }
      const stat = fs.statSync(dataFile);
      const raw = fs.readFileSync(dataFile, 'utf8');
      return { family: parseFamily(raw), updatedAt: Math.round(stat.mtimeMs), initialized: true };
    } catch {
      return { family: emptyFamily(), updatedAt: null, initialized: false };
    }
  }

  function writeStored(familyObj) {
    const validated = parseFamily(JSON.stringify(familyObj));
    const dir = path.dirname(dataFile);
    fs.mkdirSync(dir, { recursive: true });
    const tmp = `${dataFile}.${process.pid}.${Date.now()}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(validated, null, 2), 'utf8');
    fs.renameSync(tmp, dataFile);
    const stat = fs.statSync(dataFile);
    return { family: validated, updatedAt: Math.round(stat.mtimeMs), initialized: true };
  }

  function sendJson(res, statusCode, payload) {
    const body = JSON.stringify(payload);
    res.writeHead(statusCode, {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    });
    res.end(body);
  }

  function readJsonBody(req, maxBytes = 8_500_000) {
    return new Promise((resolve, reject) => {
      const chunks = [];
      let total = 0;
      req.on('data', chunk => {
        total += chunk.length;
        if (total > maxBytes) {
          reject(new Error('payload_too_large'));
          req.destroy();
          return;
        }
        chunks.push(chunk);
      });
      req.on('end', () => {
        try {
          const text = Buffer.concat(chunks).toString('utf8');
          resolve(text ? JSON.parse(text) : {});
        } catch {
          reject(new Error('invalid_json'));
        }
      });
      req.on('error', reject);
    });
  }

  function profileSummary(p) {
    return {
      id: p.id,
      name: p.name,
      age: p.age,
      avatar: p.avatar,
      language: p.language,
      goal: p.goal,
      stars: p.stars,
      limitMinutes: p.limitMinutes,
      rate: p.rate,
      reducedMotion: p.reducedMotion,
      vocabulary: {
        en: vocabularyEvidence(p, 'en'),
        ar: vocabularyEvidence(p, 'ar'),
      },
      reports: {
        en: Object.fromEntries(SKILLS.map(skill => [skill, report(p, skill, 'en')])),
        ar: Object.fromEntries(SKILLS.map(skill => [skill, report(p, skill, 'ar')])),
      },
      dailyPlan: dailyPlan(p, ITEM_NAMES, localDate()),
      artworksCount: p.artworks.length,
      memory: { en: recallReport(p,'en'), ar: recallReport(p,'ar') },
      learningStyle: p.learningStyle || (p.age <= 5 ? 'pictures' : 'letters'),
      eventsCount: p.events.length,
    };
  }

  const server = http.createServer(async (req, res) => {
    const method = req.method || 'GET';
    const rawUrl = req.url || '/';
    let pathname;
    try {
      pathname = decodeURIComponent(rawUrl.split('?')[0]);
    } catch {
      sendJson(res, 400, { ok: false, error: 'Invalid request URL.' });
      return;
    }

    const origin = req.headers.origin;
    if (pathname.startsWith('/api/') && origin && origin !== `http://${req.headers.host}` && origin !== `https://${req.headers.host}`) {
      sendJson(res, 403, { ok: false, error: 'Use the local server from its own address.' });
      return;
    }

    if (method === 'OPTIONS') {
      res.writeHead(204);
      res.end();
      return;
    }

    if (pathname === '/api/health' && method === 'GET') {
      const state = readStored();
      sendJson(res, 200, {
        status: 'ok',
        version: '1.1.0',
        initialized: state.initialized,
        updatedAt: state.updatedAt,
        profilesCount: state.family.profiles.length,
      });
      return;
    }

    if (pathname === '/api/content' && method === 'GET') {
      sendJson(res, 200, {
        categories: CATEGORY_NAMES,
        items: ITEMS.map(i => ({
          id: i.name,
          category: i.cat,
          emoji: i.emoji,
          en: lesson(i.name, 'en'),
          ar: lesson(i.name, 'ar'),
        })),
      });
      return;
    }

    if (pathname === '/api/family' && method === 'GET') {
      const state = readStored();
      sendJson(res, 200, state);
      return;
    }

    if (pathname === '/api/family' && (method === 'PUT' || method === 'POST')) {
      try {
        const body = await readJsonBody(req);
        const candidate = body && body.family ? body.family : body;
        const saved = writeStored(candidate);
        sendJson(res, 200, { ok: true, ...saved });
      } catch {
        sendJson(res, 400, { ok: false, error: 'Invalid family data payload.' });
      }
      return;
    }

    if (pathname === '/api/profiles' && method === 'GET') {
      const { family, updatedAt } = readStored();
      sendJson(res, 200, {
        activeId: family.activeId,
        uiLanguage: family.uiLanguage,
        updatedAt,
        profiles: family.profiles.map(profileSummary),
      });
      return;
    }

    if (pathname === '/api/profiles' && method === 'POST') {
      try {
        const body = await readJsonBody(req);
        const { family } = readStored();
        if (family.profiles.length >= 8) {
          sendJson(res, 400, { ok: false, error: 'Maximum of 8 profiles reached.' });
          return;
        }
        const name = typeof body.name === 'string' ? body.name.trim() : '';
        const normalized = name.normalize('NFKC').toLocaleLowerCase();
        if (!normalized || family.profiles.some(p => p.name.trim().normalize('NFKC').toLocaleLowerCase() === normalized)) {
          sendJson(res, 400, { ok: false, error: 'Invalid or duplicate nickname.' });
          return;
        }
        const created = {
          ...createProfile(
            name,
            Number(body.age) || 5,
            body.language === 'ar' ? 'ar' : 'en',
            body.goal === 'reading' ? 'reading' : 'vocabulary',
            typeof body.avatar === 'string' ? body.avatar : '🦁'
          ),
          limitMinutes: [5, 10, 15, 20].includes(Number(body.limitMinutes)) ? Number(body.limitMinutes) : 10,
          rate: [0.65, 0.8, 1].includes(Number(body.rate)) ? Number(body.rate) : 0.8,
          reducedMotion: Boolean(body.reducedMotion),
          ...(body.learningStyle && ['pictures','letters'].includes(body.learningStyle) ? { learningStyle: body.learningStyle } : {}),
        };
        const nextFamily = {
          ...family,
          activeId: created.id,
          uiLanguage: created.language,
          profiles: [...family.profiles, created],
        };
        const saved = writeStored(nextFamily);
        sendJson(res, 201, { ok: true, profile: profileSummary(created), family: saved.family, updatedAt: saved.updatedAt });
      } catch {
        sendJson(res, 400, { ok: false, error: 'Could not create profile.' });
      }
      return;
    }

    const eventMatch = pathname.match(/^\/api\/profiles\/([^/]+)\/events$/);
    if (eventMatch && method === 'POST') {
      try {
        const profileId = eventMatch[1];
        const body = await readJsonBody(req);
        const { family } = readStored();
        const target = family.profiles.find(p => p.id === profileId);
        if (!target) {
          sendJson(res, 404, { ok: false, error: 'Profile not found.' });
          return;
        }
        const at = Number(body.at) || Date.now();
        const event = {
          id: typeof body.id === 'string' && body.id ? body.id : uid(),
          at,
          date: typeof body.date === 'string' ? body.date : localDate(at),
          item: body.item,
          language: body.language || target.language,
          skill: body.skill,
          correct: Boolean(body.correct),
          hints: Number(body.hints) || 0,
          attempts: Number(body.attempts) || 1,
          level: Number(body.level) || 1,
          source: body.source || 'practice',
          ...(body.taskId ? { taskId: String(body.taskId) } : {}),
          ...(body.journeyId ? { journeyId: String(body.journeyId) } : {}),
          ...(body.reviewOf ? { reviewOf: String(body.reviewOf) } : {}),
          ...(body.variant ? { variant: String(body.variant) } : {}),
        };
        const updatedProfile = addEvent(target, event);
        const nextFamily = {
          ...family,
          profiles: family.profiles.map(p => (p.id === profileId ? updatedProfile : p)),
        };
        const saved = writeStored(nextFamily);
        const refreshed = saved.family.profiles.find(p => p.id === profileId);
        sendJson(res, 200, { ok: true, profile: profileSummary(refreshed), updatedAt: saved.updatedAt });
      } catch {
        sendJson(res, 400, { ok: false, error: 'Invalid learning event.' });
      }
      return;
    }

    const artworksMatch = pathname.match(/^\/api\/profiles\/([^/]+)\/artworks$/);
    if (artworksMatch && method === 'POST') {
      try {
        const profileId = artworksMatch[1];
        const body = await readJsonBody(req);
        const { family } = readStored();
        const target = family.profiles.find(p => p.id === profileId);
        if (!target) {
          sendJson(res, 404, { ok: false, error: 'Profile not found.' });
          return;
        }
        const at = Date.now();
        const artwork = {
          id: uid(),
          at,
          item: String(body.item || 'Apple'),
          strokes: Array.isArray(body.strokes) ? body.strokes : [],
        };
        const updatedProfile = addEvent(
          { ...target, artworks: [...target.artworks, artwork].slice(-30) },
          {
            id: uid(),
            date: localDate(at),
            at,
            item: artwork.item,
            language: target.language,
            skill: 'creativity',
            correct: true,
            hints: 0,
            attempts: 1,
            level: 1,
            source: 'practice',
          }
        );
        const nextFamily = {
          ...family,
          profiles: family.profiles.map(p => (p.id === profileId ? updatedProfile : p)),
        };
        const saved = writeStored(nextFamily);
        sendJson(res, 201, { ok: true, artwork, artworksCount: updatedProfile.artworks.length, updatedAt: saved.updatedAt });
      } catch {
        sendJson(res, 400, { ok: false, error: 'Invalid artwork payload.' });
      }
      return;
    }

    const deleteArtMatch = pathname.match(/^\/api\/profiles\/([^/]+)\/artworks\/([^/]+)$/);
    if (deleteArtMatch && method === 'DELETE') {
      try {
        const [, profileId, artId] = deleteArtMatch;
        const { family } = readStored();
        const target = family.profiles.find(p => p.id === profileId);
        if (!target) {
          sendJson(res, 404, { ok: false, error: 'Profile not found.' });
          return;
        }
        const updatedProfile = {
          ...target,
          artworks: target.artworks.filter(a => a.id !== artId),
        };
        const nextFamily = {
          ...family,
          profiles: family.profiles.map(p => (p.id === profileId ? updatedProfile : p)),
        };
        const saved = writeStored(nextFamily);
        sendJson(res, 200, { ok: true, artworksCount: updatedProfile.artworks.length, updatedAt: saved.updatedAt });
      } catch {
        sendJson(res, 400, { ok: false, error: 'Could not delete artwork.' });
      }
      return;
    }

    if (pathname.startsWith('/api/')) {
      sendJson(res, 404, { ok: false, error: 'API route not found.' });
      return;
    }

    const relative = pathname === '/' ? '/index.html' : pathname;
    const file = path.resolve(distDir, '.' + relative);
    if (!file.startsWith(distDir + path.sep)) {
      res.writeHead(403);
      res.end();
      return;
    }
    try {
      const ext = path.extname(file);
      const mime = MIME_TYPES[ext] || 'application/octet-stream';
      if (path.basename(file) === 'index.html') {
        const html = fs
          .readFileSync(file, 'utf8')
          .replace('</head>', '<script>window.__LITTLE_EXPLORERS_BACKEND__=true;</script></head>');
        res.writeHead(200, { 'Content-Type': mime, 'Cache-Control': 'no-cache' });
        res.end(html);
        return;
      }
      const bytes = fs.readFileSync(file);
      res.writeHead(200, { 'Content-Type': mime });
      res.end(bytes);
    } catch {
      res.writeHead(404);
      res.end();
    }
  });

  return { server, readStored, writeStored, dataFile, distDir };
}

function startWithPortFallback(server, initialPort, host, dataFile, maxAttempts = 10) {
  let currentPort = initialPort;
  let attempts = 0;

  server.on('error', err => {
    if (err && err.code === 'EADDRINUSE' && attempts < maxAttempts) {
      attempts += 1;
      const nextPort = currentPort + 1;
      console.log(`Port ${currentPort} is already in use, switching to port ${nextPort}...`);
      currentPort = nextPort;
      setTimeout(() => server.listen(currentPort, host), 50);
      return;
    }
    console.error('Failed to start backend server:', err.message || err);
    process.exitCode = 1;
  });

  server.on('listening', () => {
    const addr = server.address();
    const boundPort = typeof addr === 'object' && addr ? addr.port : currentPort;
    console.log(`Little Explorers backend running at http://localhost:${boundPort}`);
    console.log(`Persistent family data file: ${dataFile}`);
  });

  server.listen(currentPort, host);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT) || 4000;
  const host = process.env.HOST || '127.0.0.1';
  const { server, dataFile } = createBackendServer();
  startWithPortFallback(server, port, host, dataFile);
}
