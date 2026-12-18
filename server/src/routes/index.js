const express = require('express');
const incidentRoutes = require('./incidentRoutes');
const runbookRoutes = require('./runbookRoutes');
const statsRoutes = require('./statsRoutes');
const asyncHandler = require('../utils/asyncHandler');
const { seedDatabase } = require('../seed/seedData');

const router = express.Router();

router.get('/health', (_req, res) => {
  res.json({
    success: true,
    service: 'incidentpulse-api',
    status: 'ok',
    timestamp: new Date().toISOString(),
  });
});

router.post(
  '/seed',
  asyncHandler(async (_req, res) => {
    const result = await seedDatabase({ clearExisting: false });
    res.json({
      success: true,
      ...result,
    });
  })
);

router.use('/incidents', incidentRoutes);
router.use('/runbooks', runbookRoutes);
router.use('/stats', statsRoutes);

module.exports = router;

