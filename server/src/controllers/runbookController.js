const Runbook = require('../models/Runbook');
const Incident = require('../models/Incident');
const { AppError } = require('../middleware/errorHandler');
const asyncHandler = require('../utils/asyncHandler');
const { validateRunbookPayload } = require('../validators/runbookValidator');

const listRunbooks = asyncHandler(async (req, res) => {
  const { category, service, q } = req.query;
  const filter = {};

  if (category && category !== 'all') filter.category = category;
  if (service && service.trim()) {
    filter.service = { $regex: service.trim(), $options: 'i' };
  }
  if (q && q.trim()) {
    const pattern = q.trim();
    filter.$or = [
      { title: { $regex: pattern, $options: 'i' } },
      { summary: { $regex: pattern, $options: 'i' } },
      { service: { $regex: pattern, $options: 'i' } },
    ];
  }

  const runbooks = await Runbook.find(filter).sort({ updatedAt: -1 });

  res.json({
    success: true,
    count: runbooks.length,
    data: runbooks,
  });
});

const getRunbookById = asyncHandler(async (req, res) => {
  const runbook = await Runbook.findById(req.params.id);
  if (!runbook) {
    throw new AppError('Runbook not found', 404);
  }

  res.json({
    success: true,
    data: runbook,
  });
});

const createRunbook = asyncHandler(async (req, res) => {
  const payload = validateRunbookPayload(req.body, { partial: false });
  const runbook = await Runbook.create(payload);

  res.status(201).json({
    success: true,
    data: runbook,
  });
});

const updateRunbook = asyncHandler(async (req, res) => {
  const updates = validateRunbookPayload(req.body, { partial: true });
  const runbook = await Runbook.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true,
  });

  if (!runbook) {
    throw new AppError('Runbook not found', 404);
  }

  res.json({
    success: true,
    data: runbook,
  });
});

const deleteRunbook = asyncHandler(async (req, res) => {
  const deleted = await Runbook.findByIdAndDelete(req.params.id);
  if (!deleted) {
    throw new AppError('Runbook not found', 404);
  }

  await Incident.updateMany({ runbook: req.params.id }, { $set: { runbook: null } });

  res.json({
    success: true,
    message: 'Runbook deleted successfully',
  });
});

module.exports = {
  listRunbooks,
  getRunbookById,
  createRunbook,
  updateRunbook,
  deleteRunbook,
};

