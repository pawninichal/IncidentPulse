const Incident = require('../models/Incident');
const Runbook = require('../models/Runbook');

const sampleRunbooks = [
  {
    title: 'API Gateway 5xx Spike Mitigation',
    service: 'api-gateway',
    category: 'networking',
    severityTarget: 'critical',
    estimatedMinutes: 15,
    owner: 'Platform SRE',
    summary: 'Diagnose elevated 502/504 errors at the edge gateway, verify upstream pod health, and shed excess traffic if needed.',
    steps: [
      {
        order: 1,
        title: 'Check edge gateway error rate and upstream timeouts',
        command: 'kubectl logs -n ingress deploy/api-gateway --tail=200 | grep "50[24]"',
        notes: 'Confirm whether 502 (bad upstream) or 504 (gateway timeout) dominates.',
      },
      {
        order: 2,
        title: 'Verify healthy endpoints behind the gateway service',
        command: 'kubectl get endpoints -n production api-core',
        notes: 'If endpoints are empty or flapping, inspect pod readiness probes.',
      },
      {
        order: 3,
        title: 'Scale upstream replicas or enable circuit breaker',
        command: 'kubectl scale deployment/api-core -n production --replicas=6',
        notes: 'Monitor p99 latency for 5 minutes after scaling.',
      },
    ],
  },
  {
    title: 'MongoDB Connection Pool Saturation',
    service: 'orders-db',
    category: 'database',
    severityTarget: 'high',
    estimatedMinutes: 20,
    owner: 'Database Reliability',
    summary: 'Resolve connection pool exhaustion caused by slow unindexed queries or leaked client connections.',
    steps: [
      {
        order: 1,
        title: 'Inspect active connections and slow operations',
        command: 'mongosh --eval "db.currentOp({ active: true, secs_running: { $gt: 2 } })"',
        notes: 'Look for collection scans (COLLSCAN) blocking worker threads.',
      },
      {
        order: 2,
        title: 'Verify connection pool size in service env config',
        command: 'kubectl set env deploy/orders-service MONGO_MAX_POOL_SIZE=40',
        notes: 'Keep total pool connections across replicas under 70% of maxConnections.',
      },
    ],
  },
  {
    title: 'Redis Cache Eviction & Cold-Start Recovery',
    service: 'session-cache',
    category: 'infrastructure',
    severityTarget: 'medium',
    estimatedMinutes: 10,
    owner: 'Core Infra',
    summary: 'Handle sudden Redis memory pressure or primary failover causing cache misses and auth latency.',
    steps: [
      {
        order: 1,
        title: 'Check memory fragmentation and evicted keys',
        command: 'redis-cli INFO memory && redis-cli INFO stats | grep evicted_keys',
        notes: 'Confirm whether maxmemory-policy is set to allkeys-lru.',
      },
      {
        order: 2,
        title: 'Warm critical lookup keys and monitor hit ratio',
        command: 'curl -X POST https://internal.ops/cache/warm-sessions',
        notes: 'Verify hit ratio climbs back above 92%.',
      },
    ],
  },
];

async function seedDatabase({ clearExisting = false } = {}) {
  const existingIncidents = await Incident.countDocuments();
  const existingRunbooks = await Runbook.countDocuments();

  if (!clearExisting && (existingIncidents > 0 || existingRunbooks > 0)) {
    return {
      seeded: false,
      runbooksCreated: 0,
      incidentsCreated: 0,
      message: 'Database already contains data.',
    };
  }

  if (clearExisting) {
    await Promise.all([Incident.deleteMany({}), Runbook.deleteMany({})]);
  }

  const createdRunbooks = await Runbook.insertMany(sampleRunbooks);
  const now = Date.now();

  const sampleIncidents = [
    {
      incidentKey: 'INC-1042',
      title: 'Elevated 502 Bad Gateway errors on checkout API',
      summary: 'Edge load balancer reported 8.4% 502 responses across us-east-1 production pods following v2.14.0 rollout.',
      service: 'api-gateway',
      environment: 'production',
      severity: 'critical',
      status: 'investigating',
      assignee: 'Pawni Nichal',
      reporter: 'PagerDuty Alert',
      runbook: createdRunbooks[0]._id,
      createdAt: new Date(now - 48 * 60000),
      timeline: [
        {
          type: 'status_change',
          author: 'PagerDuty Alert',
          message: 'Incident opened on api-gateway (production) with CRITICAL severity.',
          createdAt: new Date(now - 48 * 60000),
        },
        {
          type: 'action',
          author: 'Pawni Nichal',
          message: 'Attached API Gateway 5xx Spike Mitigation runbook and started checking upstream endpoints.',
          createdAt: new Date(now - 35 * 60000),
        },
      ],
    },
    {
      incidentKey: 'INC-1041',
      title: 'Orders DB connection timeouts during peak batch sync',
      summary: 'Orders service logged MongooseServerSelectionError and pool wait queue saturation during nightly invoice sync.',
      service: 'orders-db',
      environment: 'production',
      severity: 'high',
      status: 'monitoring',
      assignee: 'Aarav Mehta',
      reporter: 'Grafana Monitor',
      runbook: createdRunbooks[1]._id,
      createdAt: new Date(now - 135 * 60000),
      timeline: [
        {
          type: 'status_change',
          author: 'Grafana Monitor',
          message: 'Incident opened on orders-db (production) with HIGH severity.',
          createdAt: new Date(now - 135 * 60000),
        },
        {
          type: 'mitigation',
          author: 'Aarav Mehta',
          message: 'Throttled batch worker concurrency from 16 to 4 and increased maxPoolSize.',
          createdAt: new Date(now - 60 * 60000),
        },
      ],
    },
    {
      incidentKey: 'INC-1040',
      title: 'Staging Redis session cache eviction spike',
      summary: 'Integration test suite caused session-cache memory usage to hit 98% on staging cluster.',
      service: 'session-cache',
      environment: 'staging',
      severity: 'medium',
      status: 'open',
      assignee: 'Unassigned',
      reporter: 'CI Pipeline',
      runbook: createdRunbooks[2]._id,
      createdAt: new Date(now - 210 * 60000),
      timeline: [
        {
          type: 'status_change',
          author: 'CI Pipeline',
          message: 'Incident opened on session-cache (staging) with MEDIUM severity.',
          createdAt: new Date(now - 210 * 60000),
        },
      ],
    },
    {
      incidentKey: 'INC-1039',
      title: 'TLS certificate renewal webhook failure in auth-service',
      summary: 'Automated cert-manager webhook returned 403 on staging cluster due to expired RBAC token.',
      service: 'auth-service',
      environment: 'staging',
      severity: 'low',
      status: 'resolved',
      assignee: 'Pawni Nichal',
      reporter: 'CertBot Cron',
      rootCause: 'ServiceAccount token secret for cert-manager webhook was rotated without updating deployment manifest.',
      preventionNotes: 'Switched to projected bound ServiceAccount tokens and added 14-day expiry alert.',
      createdAt: new Date(now - 420 * 60000),
      resolvedAt: new Date(now - 385 * 60000),
      timeline: [
        {
          type: 'status_change',
          author: 'CertBot Cron',
          message: 'Incident opened on auth-service (staging) with LOW severity.',
          createdAt: new Date(now - 420 * 60000),
        },
        {
          type: 'status_change',
          author: 'Pawni Nichal',
          message: 'Status changed from open to resolved.',
          createdAt: new Date(now - 385 * 60000),
        },
      ],
    },
  ];

  const createdIncidents = await Incident.insertMany(sampleIncidents);

  return {
    seeded: true,
    runbooksCreated: createdRunbooks.length,
    incidentsCreated: createdIncidents.length,
    message: 'Sample incidents and runbooks seeded successfully.',
  };
}

module.exports = { sampleRunbooks, seedDatabase };

