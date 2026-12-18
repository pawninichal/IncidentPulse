const express = require('express');
const validateObjectId = require('../middleware/validateObjectId');
const {
  listRunbooks,
  getRunbookById,
  createRunbook,
  updateRunbook,
  deleteRunbook,
} = require('../controllers/runbookController');

const router = express.Router();

router.route('/').get(listRunbooks).post(createRunbook);

router
  .route('/:id')
  .all(validateObjectId('id'))
  .get(getRunbookById)
  .patch(updateRunbook)
  .delete(deleteRunbook);

module.exports = router;

