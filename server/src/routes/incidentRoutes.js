const express = require('express');
const validateObjectId = require('../middleware/validateObjectId');
const {
  listIncidents,
  getIncidentById,
  createIncident,
  updateIncident,
  addTimelineEntry,
  deleteIncident,
} = require('../controllers/incidentController');

const router = express.Router();

router.route('/').get(listIncidents).post(createIncident);

router
  .route('/:id')
  .all(validateObjectId('id'))
  .get(getIncidentById)
  .patch(updateIncident)
  .delete(deleteIncident);

router.post('/:id/timeline', validateObjectId('id'), addTimelineEntry);

module.exports = router;

