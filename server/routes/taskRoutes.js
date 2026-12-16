const express = require('express');
const auth = require('../middleware/auth');
const asyncHandler = require('../middleware/asyncHandler');
const {
  getTasks,
  createTask,
  updateTask,
  toggleTask,
  deleteTask,
} = require('../controllers/taskController');

const router = express.Router();

router.use(auth);
router.get('/', asyncHandler(getTasks));
router.post('/', asyncHandler(createTask));
router.put('/:id', asyncHandler(updateTask));
router.patch('/:id/toggle', asyncHandler(toggleTask));
router.delete('/:id', asyncHandler(deleteTask));

module.exports = router;
