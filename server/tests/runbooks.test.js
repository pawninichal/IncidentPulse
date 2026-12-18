const { describe, it, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const createApp = require('../src/app');
const { setupTestDB, clearTestDB, teardownTestDB } = require('./setup');

const app = createApp();

describe('Runbook API & Incident linking', () => {
  before(async () => {
    await setupTestDB();
  });

  beforeEach(async () => {
    await clearTestDB();
  });

  after(async () => {
    await teardownTestDB();
  });

  it('creates, updates, links to incident, and cleans up reference on delete', async () => {
    const rbRes = await request(app)
      .post('/api/runbooks')
      .send({
        title: 'Kafka Consumer Lag Recovery',
        service: 'events-worker',
        category: 'infrastructure',
        severityTarget: 'high',
        estimatedMinutes: 12,
        owner: 'Platform SRE',
        summary: 'Rebalance partitions and inspect dead-letter queue when lag exceeds 50k.',
        steps: [
          {
            title: 'Check consumer group lag',
            command: 'kafka-consumer-groups --describe --group events-worker',
          },
        ],
      })
      .expect(201);

    const runbookId = rbRes.body.data._id;

    const incRes = await request(app)
      .post('/api/incidents')
      .send({
        title: 'Consumer lag crossing threshold',
        summary: 'events-worker consumer lag reached 75,000 messages in production.',
        service: 'events-worker',
        environment: 'production',
        severity: 'high',
        reporter: 'Alertmanager',
        runbook: runbookId,
      })
      .expect(201);

    assert.equal(incRes.body.data.runbook._id, runbookId);

    await request(app)
      .patch(`/api/runbooks/${runbookId}`)
      .send({ estimatedMinutes: 18 })
      .expect(200);

    await request(app).delete(`/api/runbooks/${runbookId}`).expect(200);

    const fetchedInc = await request(app)
      .get(`/api/incidents/${incRes.body.data._id}`)
      .expect(200);
    assert.equal(fetchedInc.body.data.runbook, null);
  });

  it('validates that runbook must contain at least one step', async () => {
    await request(app)
      .post('/api/runbooks')
      .send({
        title: 'Empty Runbook',
        service: 'billing',
        owner: 'SRE',
        summary: 'Missing steps should fail validation.',
        steps: [],
      })
      .expect(400);
  });
});

