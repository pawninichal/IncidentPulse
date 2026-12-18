const Incident = require('../models/Incident');
const Runbook = require('../models/Runbook');
const { AppError } = require('../middleware/errorHandler');
const asyncHandler = require('../utils/asyncHandler');
const {
  validateCreateIncident,
  validateUpdateIncident,
  validateTimelineEntry,
} = require('../validators/incidentValidator');

const SEVERITY_RANK = { critical: 4, high: 3, medium: 2, low: 1 };

async function ensureRunbookExists(runbookId) {
  if (!runbookId) return;
  const exists = await Runbook.exists({ _id: runbookId });
  if (!exists) {
    throw new AppError('Referenced runbook was not found', 404);
  }
}

const listIncidents = asyncHandler(async (req, res) => {
  const { status, severity, environment, service, q, sort = 'newest' } = req.query;
  const filter = {};

  if (status && status !== 'all') filter.status = status;
  if (severity && severity !== 'all') filter.severity = severity;
  if (environment && environment !== 'all') filter.environment = environment;
  if (service && service.trim()) {
    filter.service = { $regex: service.trim(), $options: 'i' };
  }
  if (q && q.trim()) {
    const pattern = q.trim();
    filter.$or = [
      { incidentKey: { $regex: pattern, $options: 'i' } },
      { title: { $regex: pattern, $options: 'i' } },
      { summary: { $regex: pattern, $options: 'i' } },
      { service: { $regex: pattern, $options: 'i' } },
      { assignee: { $regex: pattern, $options: 'i' } },
    ];
  }

  let incidents = await Incident.find(filter)
    .populate('runbook', 'title service category estimatedMinutes')
    .sort({ createdAt: -1 });

  if (sort === 'severity') {
    incidents = incidents.sort(
      (a, b) => (SEVERITY_RANK[b.severity] || 0) - (SEVERITY_RANK[a.severity] || 0)
    );
  } else if (sort === 'oldest') {
    incidents = incidents.reverse();
  }

  res.json({
    success: true,
    count: incidents.length,
    data: incidents,
  });
});

const getIncidentById = asyncHandler(async (req, res) => {
  const incident = await Incident.findById(req.params.id).populate('runbook');
  if (!incident) {
    throw new AppError('Incident not found', 404);
  }

  res.json({
    success: true,
    data: incident,
  });
});

const createIncident = asyncHandler(async (req, res) => {
  const data = validateCreateIncident(req.body);
  await ensureRunbookExists(data.runbook);

  const incident = await Incident.create({
    ...data,
    status: 'open',
    timeline: [
      {
        type: 'status_change',
        author: data.reporter,
        message: `Incident opened on ${data.service} (${data.environment}) with ${data.severity.toUpperCase()} severity.`,
      },
    ],
  });

  await incident.populate('runbook', 'title service category estimatedMinutes');

  res.status(201).json({
    success: true,
    data: incident,
  });
});

const updateIncident = asyncHandler(async (req, res) => {
  const updates = validateUpdateIncident(req.body);
  const incident = await Incident.findById(req.params.id);

  if (!incident) {
    throw new AppError('Incident not found', 404);
  }

  if (updates.runbook !== undefined) {
    await ensureRunbookExists(updates.runbook);
  }

  const actor = (typeof req.body?.actor === 'string' && req.body.actor.trim()) || incident.assignee || 'On-call Engineer';
  const previousStatus = incident.status;
  const previousSeverity = incident.severity;

  Object.assign(incident, updates);

  if (updates.status && updates.status !== previousStatus) {
    if (updates.status === 'resolved') {
      incident.resolvedAt = new Date();
    } else if (previousStatus === 'resolved') {
      incident.resolvedAt = null;
    }

    incident.timeline.push({
      type: 'status_change',
      author: actor,
      message: `Status changed from ${previousStatus} to ${updates.status}.`,
    });
  }

  if (updates.severity && updates.severity !== previousSeverity) {
    incident.timeline.push({
      type: 'action',
      author: actor,
      message: `Severity updated from ${previousSeverity.toUpperCase()} to ${updates.severity.toUpperCase()}.`,
    });
  }

  await incident.save();
  await incident.populate('runbook');

  res.json({
    success: true,
    data: incident,
  });
});

const addTimelineEntry = asyncHandler(async (req, res) => {
  const entry = validateTimelineEntry(req.body);
  const incident = await Incident.findById(req.params.id);

  if (!incident) {
    throw new AppError('Incident not found', 404);
  }

  incident.timeline.push(entry);
  await incident.save();
  await incident.populate('runbook');

  res.status(201).json({
    success: true,
    data: incident,
  });
});

const deleteIncident = asyncHandler(async (req, res) => {
  const deleted = await Incident.findByIdAndDelete(req.params.id);
  if (!deleted) {
    throw new AppError('Incident not found', 404);
  }

  res.json({
    success: true,
    message: 'Incident deleted successfully',
  });
});

module.exports = {
  listIncidents,
  getIncidentById,
  createIncident,
  updateIncident,
  addTimelineEntry,
  deleteIncident,
};

