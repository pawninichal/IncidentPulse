const Incident = require('../models/Incident');
const Runbook = require('../models/Runbook');
const asyncHandler = require('../utils/asyncHandler');

const getStats = asyncHandler(async (_req, res) => {
  const [totalIncidents, activeIncidents, criticalActive, resolvedIncidents, runbookCount, byStatusAgg, bySeverityAgg, resolvedDocs] =
    await Promise.all([
      Incident.countDocuments(),
      Incident.countDocuments({ status: { $ne: 'resolved' } }),
      Incident.countDocuments({ status: { $ne: 'resolved' }, severity: 'critical' }),
      Incident.countDocuments({ status: 'resolved' }),
      Runbook.countDocuments(),
      Incident.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Incident.aggregate([
        { $match: { status: { $ne: 'resolved' } } },
        { $group: { _id: '$severity', count: { $sum: 1 } } },
      ]),
      Incident.find({ status: 'resolved', resolvedAt: { $ne: null } }).select('createdAt resolvedAt'),
    ]);

  const byStatus = { open: 0, investigating: 0, monitoring: 0, resolved: 0 };
  byStatusAgg.forEach((row) => {
    if (row._id in byStatus) byStatus[row._id] = row.count;
  });

  const activeBySeverity = { critical: 0, high: 0, medium: 0, low: 0 };
  bySeverityAgg.forEach((row) => {
    if (row._id in activeBySeverity) activeBySeverity[row._id] = row.count;
  });

  let avgResolutionMinutes = 0;
  if (resolvedDocs.length > 0) {
    const totalMins = resolvedDocs.reduce((sum, doc) => {
      const diffMs = Math.max(60000, doc.resolvedAt.getTime() - doc.createdAt.getTime());
      return sum + Math.round(diffMs / 60000);
    }, 0);
    avgResolutionMinutes = Math.round(totalMins / resolvedDocs.length);
  }

  res.json({
    success: true,
    data: {
      totalIncidents,
      activeIncidents,
      criticalActive,
      resolvedIncidents,
      runbookCount,
      avgResolutionMinutes,
      byStatus,
      activeBySeverity,
    },
  });
});

module.exports = { getStats };

