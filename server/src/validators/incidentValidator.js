const mongoose = require('mongoose');
const { AppError } = require('../middleware/errorHandler');
const { trimString } = require('../utils/normalize');

const ENVIRONMENTS = ['production', 'staging', 'development'];
const SEVERITIES = ['critical', 'high', 'medium', 'low'];
const STATUSES = ['open', 'investigating', 'monitoring', 'resolved'];
const TIMELINE_TYPES = ['note', 'action', 'mitigation'];

function validateCreateIncident(body) {
  const errors = [];
  const title = trimString(body?.title);
  const summary = trimString(body?.summary);
  const service = trimString(body?.service);
  const reporter = trimString(body?.reporter);
  const assignee = trimString(body?.assignee) || 'Unassigned';
  const environment = body?.environment || 'production';
  const severity = body?.severity || 'high';
  const runbook = body?.runbook || null;

  if (title.length < 4 || title.length > 160) {
    errors.push({ field: 'title', message: 'Title must be between 4 and 160 characters.' });
  }
  if (summary.length < 10 || summary.length > 2000) {
    errors.push({ field: 'summary', message: 'Summary must be between 10 and 2000 characters.' });
  }
  if (!service || service.length > 80) {
    errors.push({ field: 'service', message: 'Service is required (max 80 characters).' });
  }
  if (!reporter || reporter.length > 80) {
    errors.push({ field: 'reporter', message: 'Reporter is required (max 80 characters).' });
  }
  if (!ENVIRONMENTS.includes(environment)) {
    errors.push({ field: 'environment', message: `Environment must be one of: ${ENVIRONMENTS.join(', ')}.` });
  }
  if (!SEVERITIES.includes(severity)) {
    errors.push({ field: 'severity', message: `Severity must be one of: ${SEVERITIES.join(', ')}.` });
  }
  if (runbook && !mongoose.Types.ObjectId.isValid(runbook)) {
    errors.push({ field: 'runbook', message: 'Linked runbook must be a valid ID.' });
  }

  if (errors.length > 0) {
    throw new AppError('Validation failed for incident creation', 400, errors);
  }

  return {
    title,
    summary,
    service,
    reporter,
    assignee,
    environment,
    severity,
    runbook: runbook || null,
  };
}

function validateUpdateIncident(body) {
  const errors = [];
  const updates = {};

  if (body?.title !== undefined) {
    const title = trimString(body.title);
    if (title.length < 4 || title.length > 160) {
      errors.push({ field: 'title', message: 'Title must be between 4 and 160 characters.' });
    } else {
      updates.title = title;
    }
  }

  if (body?.summary !== undefined) {
    const summary = trimString(body.summary);
    if (summary.length < 10 || summary.length > 2000) {
      errors.push({ field: 'summary', message: 'Summary must be between 10 and 2000 characters.' });
    } else {
      updates.summary = summary;
    }
  }

  if (body?.service !== undefined) {
    const service = trimString(body.service);
    if (!service || service.length > 80) {
      errors.push({ field: 'service', message: 'Service is required (max 80 characters).' });
    } else {
      updates.service = service;
    }
  }

  if (body?.environment !== undefined) {
    if (!ENVIRONMENTS.includes(body.environment)) {
      errors.push({ field: 'environment', message: `Environment must be one of: ${ENVIRONMENTS.join(', ')}.` });
    } else {
      updates.environment = body.environment;
    }
  }

  if (body?.severity !== undefined) {
    if (!SEVERITIES.includes(body.severity)) {
      errors.push({ field: 'severity', message: `Severity must be one of: ${SEVERITIES.join(', ')}.` });
    } else {
      updates.severity = body.severity;
    }
  }

  if (body?.status !== undefined) {
    if (!STATUSES.includes(body.status)) {
      errors.push({ field: 'status', message: `Status must be one of: ${STATUSES.join(', ')}.` });
    } else {
      updates.status = body.status;
    }
  }

  if (body?.assignee !== undefined) {
    updates.assignee = trimString(body.assignee) || 'Unassigned';
  }

  if (body?.rootCause !== undefined) {
    updates.rootCause = trimString(body.rootCause);
  }

  if (body?.preventionNotes !== undefined) {
    updates.preventionNotes = trimString(body.preventionNotes);
  }

  if (body?.runbook !== undefined) {
    if (body.runbook === null || body.runbook === '') {
      updates.runbook = null;
    } else if (!mongoose.Types.ObjectId.isValid(body.runbook)) {
      errors.push({ field: 'runbook', message: 'Linked runbook must be a valid ID.' });
    } else {
      updates.runbook = body.runbook;
    }
  }

  if (errors.length > 0) {
    throw new AppError('Validation failed for incident update', 400, errors);
  }

  if (Object.keys(updates).length === 0) {
    throw new AppError('No valid fields provided for update', 400);
  }

  return updates;
}

function validateTimelineEntry(body) {
  const errors = [];
  const author = trimString(body?.author);
  const message = trimString(body?.message);
  const type = body?.type || 'note';

  if (!author || author.length > 80) {
    errors.push({ field: 'author', message: 'Author is required (max 80 characters).' });
  }
  if (!message || message.length > 1000) {
    errors.push({ field: 'message', message: 'Timeline message is required (max 1000 characters).' });
  }
  if (!TIMELINE_TYPES.includes(type)) {
    errors.push({ field: 'type', message: `Entry type must be one of: ${TIMELINE_TYPES.join(', ')}.` });
  }

  if (errors.length > 0) {
    throw new AppError('Validation failed for timeline entry', 400, errors);
  }

  return { author, message, type };
}

module.exports = {
  ENVIRONMENTS,
  SEVERITIES,
  STATUSES,
  validateCreateIncident,
  validateUpdateIncident,
  validateTimelineEntry,
};
