const { describe, it, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const createApp = require('../src/app');
const { setupTestDB, clearTestDB, teardownTestDB } = require('./setup');

const app = createApp();

describe('Incident API workflows', () => {
  before(async () => {
    await setupTestDB();
  });

  beforeEach(async () => {
    await clearTestDB();
  });

  after(async () => {
    await teardownTestDB();
  });

  it('creates, fetches, updates status/postmortem, adds timeline, and deletes an incident', async () => {
    const createRes = await request(app)
      .post('/api/incidents')
      .send({
        title: 'Checkout API latency spike',
        summary: 'p99 latency crossed 4.2s across us-east-1 production pods.',
        service: 'checkout-api',
        environment: 'production',
        severity: 'critical',
        reporter: 'Grafana Alert',
        assignee: 'Pawni Nichal',
      })
      .expect(201);

    assert.equal(createRes.body.success, true);
    const created = createRes.body.data;
    assert.match(created.incidentKey, /^INC-/);
    assert.equal(created.status, 'open');
    assert.equal(created.timeline.length, 1);

    const listRes = await request(app)
      .get('/api/incidents?severity=critical&q=checkout')
      .expect(200);
    assert.equal(listRes.body.count, 1);

    const timelineRes = await request(app)
      .post(`/api/incidents/${created._id}/timeline`)
      .send({
        author: 'Pawni Nichal',
        type: 'mitigation',
        message: 'Scaled checkout-api deployment from 3 to 6 replicas.',
      })
      .expect(201);
    assert.equal(timelineRes.body.data.timeline.length, 2);

    const resolveRes = await request(app)
      .patch(`/api/incidents/${created._id}`)
      .send({
        status: 'resolved',
        rootCause: 'Connection pool leak in v1.8.2',
        preventionNotes: 'Added maxPoolSize check and integration regression test.',
      })
      .expect(200);

    assert.equal(resolveRes.body.data.status, 'resolved');
    assert.ok(resolveRes.body.data.resolvedAt);
    assert.equal(resolveRes.body.data.timeline.length, 3);

    await request(app).delete(`/api/incidents/${created._id}`).expect(200);
    await request(app).get(`/api/incidents/${created._id}`).expect(404);
  });

  it('rejects invalid payloads and malformed ObjectIds with 400', async () => {
    const badCreate = await request(app)
      .post('/api/incidents')
      .send({
        title: 'Hi',
        summary: 'short',
        service: '',
      })
      .expect(400);

    assert.equal(badCreate.body.success, false);
    assert.ok(Array.isArray(badCreate.body.details));

    await request(app).get('/api/incidents/not-a-valid-id').expect(400);
  });
});

