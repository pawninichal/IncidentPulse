const { describe, it, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const createApp = require('../src/app');
const { setupTestDB, clearTestDB, teardownTestDB } = require('./setup');

const app = createApp();

describe('Stats & Seed API', () => {
  before(async () => {
    await setupTestDB();
  });

  beforeEach(async () => {
    await clearTestDB();
  });

  after(async () => {
    await teardownTestDB();
  });

  it('seeds demo data idempotently and computes operational metrics', async () => {
    const firstSeed = await request(app).post('/api/seed').expect(200);
    assert.equal(firstSeed.body.seeded, true);
    assert.equal(firstSeed.body.runbooksCreated, 3);
    assert.equal(firstSeed.body.incidentsCreated, 4);

    const secondSeed = await request(app).post('/api/seed').expect(200);
    assert.equal(secondSeed.body.seeded, false);

    const statsRes = await request(app).get('/api/stats').expect(200);
    assert.equal(statsRes.body.data.totalIncidents, 4);
    assert.equal(statsRes.body.data.activeIncidents, 3);
    assert.equal(statsRes.body.data.criticalActive, 1);
    assert.equal(statsRes.body.data.resolvedIncidents, 1);
    assert.equal(statsRes.body.data.runbookCount, 3);
    assert.ok(statsRes.body.data.avgResolutionMinutes > 0);
  });
});

