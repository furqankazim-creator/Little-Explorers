import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createBackendServer } from '../server/index.mjs';

async function withServer(fn) {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'little-explorers-backend-'));
  const dataFile = path.join(tmpDir, 'family.json');
  const { server } = createBackendServer({ dataFile });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;
  try {
    await fn({ baseUrl, dataFile });
  } finally {
    await new Promise(resolve => server.close(resolve));
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

test('backend health and content catalog endpoints return bilingual lessons', async () => {
  await withServer(async ({ baseUrl }) => {
    const healthRes = await fetch(`${baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    const health = await healthRes.json();
    assert.equal(health.status, 'ok');
    assert.equal(health.initialized, false);
    assert.equal(health.profilesCount, 0);

    const contentRes = await fetch(`${baseUrl}/api/content`);
    assert.equal(contentRes.status, 200);
    const content = await contentRes.json();
    assert.equal(content.items.length, 42);
    assert.equal(content.items[0].id, 'Lion');
    assert.equal(content.items[0].ar.name, 'أسد');
  });
});

test('backend creates profiles, records events and artworks, and persists family state to disk', async () => {
  await withServer(async ({ baseUrl, dataFile }) => {
    // 1. Create a profile
    const createRes = await fetch(`${baseUrl}/api/profiles`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Noor', age: 6, language: 'en', goal: 'vocabulary', avatar: '🐰', limitMinutes: 15 }),
    });
    assert.equal(createRes.status, 201);
    const created = await createRes.json();
    assert.equal(created.ok, true);
    assert.equal(created.profile.name, 'Noor');
    const profileId = created.profile.id;
    assert.equal(fs.existsSync(dataFile), true);

    // 2. Duplicate nickname is rejected
    const dupRes = await fetch(`${baseUrl}/api/profiles`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: ' noor ', age: 5, language: 'ar' }),
    });
    assert.equal(dupRes.status, 400);

    // 3. Record a learning event
    const eventRes = await fetch(`${baseUrl}/api/profiles/${profileId}/events`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        item: 'Apple',
        language: 'en',
        skill: 'recognition',
        correct: true,
        hints: 0,
        attempts: 1,
        level: 1,
        source: 'practice',
      }),
    });
    assert.equal(eventRes.status, 200);
    const eventData = await eventRes.json();
    assert.equal(eventData.profile.stars, 1);
    assert.equal(eventData.profile.vocabulary.en.recognized, 1);

    // 4. Save an artwork and then delete it
    const artRes = await fetch(`${baseUrl}/api/profiles/${profileId}/artworks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        item: 'Apple',
        strokes: [{ d: 'M 10 10 L 90 90', color: '#7044DC', width: 6 }],
      }),
    });
    assert.equal(artRes.status, 201);
    const artData = await artRes.json();
    assert.equal(artData.artworksCount, 1);

    // 5. Reject unsafe SVG path in artwork
    const badArtRes = await fetch(`${baseUrl}/api/profiles/${profileId}/artworks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        item: 'Apple',
        strokes: [{ d: 'M 10 10 <script>', color: '#7044DC', width: 6 }],
      }),
    });
    assert.equal(badArtRes.status, 400);

    // 6. Delete artwork
    const delRes = await fetch(`${baseUrl}/api/profiles/${profileId}/artworks/${artData.artwork.id}`, {
      method: 'DELETE',
    });
    assert.equal(delRes.status, 200);
    const delData = await delRes.json();
    assert.equal(delData.artworksCount, 0);

    // 7. Verify GET /api/family returns persisted state
    const famRes = await fetch(`${baseUrl}/api/family`);
    assert.equal(famRes.status, 200);
    const famData = await famRes.json();
    assert.equal(famData.initialized, true);
    assert.equal(famData.family.profiles.length, 1);
  });
});

test('local backup accepts same-origin access and remains available after a malformed request', async () => {
  await withServer(async ({ baseUrl }) => {
    const path = `${baseUrl}/api/family`;
    const external = await fetch(path, {
      method: 'PUT',
      headers: { Origin: 'https://example.com', 'Content-Type': 'application/json' },
      body: '{}',
    });
    assert.equal(external.status, 403);
    assert.equal(external.headers.has('access-control-allow-origin'), false);
    const malformed = await fetch(`${baseUrl}/api/%ZZ`);
    assert.equal(malformed.status, 400);
    const local = await fetch(path, { headers: { Origin: baseUrl } });
    assert.equal(local.status, 200);
    assert.equal((await local.json()).initialized, false);
  });
});
