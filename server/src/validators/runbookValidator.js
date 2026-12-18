const { AppError } = require('../middleware/errorHandler');
const { trimString } = require('../utils/normalize');

const CATEGORIES = ['infrastructure', 'database', 'networking', 'application', 'security'];
const SEVERITIES = ['critical', 'high', 'medium', 'low'];

function validateRunbookPayload(body, { partial = false } = {}) {
  const errors = [];
  const result = {};

  if (!partial || body?.title !== undefined) {
    const title = trimString(body?.title);
    if (title.length < 3 || title.length > 140) {
      errors.push({ field: 'title', message: 'Title must be between 3 and 140 characters.' });
    } else {
      result.title = title;
    }
  }

  if (!partial || body?.service !== undefined) {
    const service = trimString(body?.service);
    if (!service || service.length > 80) {
      errors.push({ field: 'service', message: 'Service is required (max 80 characters).' });
    } else {
      result.service = service;
    }
  }

  if (!partial || body?.owner !== undefined) {
    const owner = trimString(body?.owner);
    if (!owner || owner.length > 80) {
      errors.push({ field: 'owner', message: 'Owner is required (max 80 characters).' });
    } else {
      result.owner = owner;
    }
  }

  if (!partial || body?.summary !== undefined) {
    const summary = trimString(body?.summary);
    if (!summary || summary.length > 1000) {
      errors.push({ field: 'summary', message: 'Summary is required (max 1000 characters).' });
    } else {
      result.summary = summary;
    }
  }

  if (body?.category !== undefined) {
    if (!CATEGORIES.includes(body.category)) {
      errors.push({ field: 'category', message: `Category must be one of: ${CATEGORIES.join(', ')}.` });
    } else {
      result.category = body.category;
    }
  } else if (!partial) {
    result.category = 'application';
  }

  if (body?.severityTarget !== undefined) {
    if (!SEVERITIES.includes(body.severityTarget)) {
      errors.push({ field: 'severityTarget', message: `Severity target must be one of: ${SEVERITIES.join(', ')}.` });
    } else {
      result.severityTarget = body.severityTarget;
    }
  } else if (!partial) {
    result.severityTarget = 'high';
  }

  if (body?.estimatedMinutes !== undefined) {
    const minutes = Number(body.estimatedMinutes);
    if (!Number.isFinite(minutes) || minutes < 1 || minutes > 1440) {
      errors.push({ field: 'estimatedMinutes', message: 'Estimated minutes must be between 1 and 1440.' });
    } else {
      result.estimatedMinutes = Math.round(minutes);
    }
  } else if (!partial) {
    result.estimatedMinutes = 15;
  }

  if (!partial || body?.steps !== undefined) {
    if (!Array.isArray(body?.steps) || body.steps.length === 0) {
      errors.push({ field: 'steps', message: 'At least one runbook step is required.' });
    } else {
      const normalizedSteps = [];
      body.steps.forEach((step, idx) => {
        const stepTitle = trimString(step?.title);
        if (!stepTitle || stepTitle.length > 140) {
          errors.push({
            field: `steps[${idx}].title`,
            message: `Step ${idx + 1} title is required (max 140 characters).`,
          });
          return;
        }
        normalizedSteps.push({
          order: idx + 1,
          title: stepTitle,
          command: trimString(step?.command),
          notes: trimString(step?.notes),
        });
      });
      result.steps = normalizedSteps;
    }
  }

  if (errors.length > 0) {
    throw new AppError('Validation failed for runbook', 400, errors);
  }

  if (partial && Object.keys(result).length === 0) {
    throw new AppError('No valid fields provided for runbook update', 400);
  }

  return result;
}

module.exports = {
  CATEGORIES,
  validateRunbookPayload,
};
