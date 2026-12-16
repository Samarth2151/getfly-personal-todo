const Task = require('../models/Task');

const VALID_PRIORITIES = ['low', 'medium', 'high'];

function parseDate(value) {
  if (
    value === undefined ||
    value === null ||
    (typeof value !== 'string' && typeof value !== 'number') ||
    (typeof value === 'string' && value.trim() === '')
  ) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function buildTaskFilter(req, now, upcomingCutoff) {
  const filter = { user: req.userId };
  const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
  if (search) {
    const searchRegex = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ title: searchRegex }, { description: searchRegex }];
  }

  if (VALID_PRIORITIES.includes(req.query.priority)) {
    filter.priority = req.query.priority;
  }

  switch (req.query.status) {
    case 'pending':
      filter.isCompleted = false;
      break;
    case 'completed':
      filter.isCompleted = true;
      break;
    case 'overdue':
      filter.isCompleted = false;
      filter.dueDate = { $lt: now };
      break;
    case 'upcoming':
      filter.isCompleted = false;
      filter.dueDate = { $gte: now, $lte: upcomingCutoff };
      break;
  }

  return filter;
}

async function getTasks(req, res) {
  const now = new Date();
  const upcomingCutoff = new Date(now.getTime() + 48 * 60 * 60 * 1000);

  const allUserTasks = await Task.find({ user: req.userId })
    .select('isCompleted dueDate')
    .lean();
  const stats = allUserTasks.reduce(
    (counts, task) => {
      counts.total += 1;
      if (task.isCompleted === true) {
        counts.completed += 1;
      } else if (task.isCompleted === false) {
        counts.pending += 1;
        if (task.dueDate < now) counts.overdue += 1;
        if (task.dueDate >= now && task.dueDate <= upcomingCutoff) counts.upcoming += 1;
      }
      return counts;
    },
    { total: 0, completed: 0, pending: 0, overdue: 0, upcoming: 0 }
  );

  const filter = buildTaskFilter(req, now, upcomingCutoff);
  const sort = req.query.sort === 'dueDate'
    ? { dueDate: 1 }
    : req.query.sort === 'priority'
      ? { dueDate: 1 }
      : { createdAt: -1 };
  const tasks = await Task.find(filter).sort(sort);
  if (req.query.sort === 'priority') {
    const priorityOrder = { high: 0, medium: 1, low: 2 };
    tasks.sort((first, second) => priorityOrder[first.priority] - priorityOrder[second.priority]);
  }

  return res.status(200).json({ tasks, stats });
}

async function createTask(req, res) {
  const body = req.body || {};
  const title = typeof body.title === 'string' ? body.title.trim() : '';
  const dueDate = parseDate(body.dueDate);

  if (!title || title.length > 140) {
    return res.status(400).json({ message: 'Title is required and must be 140 characters or fewer' });
  }
  if (!dueDate) return res.status(400).json({ message: 'A valid dueDate is required' });

  const description = body.description === undefined ? '' : body.description;
  if (typeof description !== 'string' || description.length > 1500) {
    return res.status(400).json({ message: 'Description must be 1500 characters or fewer' });
  }

  const priority = VALID_PRIORITIES.includes(body.priority) ? body.priority : 'medium';
  const task = await Task.create({
    user: req.userId,
    title,
    description,
    priority,
    dueDate,
  });
  return res.status(201).json({ task });
}

async function updateTask(req, res) {
  const task = await Task.findOne({ _id: req.params.id, user: req.userId });
  if (!task) return res.status(404).json({ message: 'Task not found' });

  const body = req.body || {};
  let changed = false;

  if (body.title !== undefined) {
    if (typeof body.title !== 'string' || !body.title.trim() || body.title.trim().length > 140) {
      return res.status(400).json({ message: 'Title is required and must be 140 characters or fewer' });
    }
    task.title = body.title.trim();
    changed = true;
  }

  if (body.description !== undefined) {
    if (typeof body.description !== 'string' || body.description.length > 1500) {
      return res.status(400).json({ message: 'Description must be 1500 characters or fewer' });
    }
    task.description = body.description;
    changed = true;
  }

  if (body.priority !== undefined) {
    if (!VALID_PRIORITIES.includes(body.priority)) {
      return res.status(400).json({ message: 'Priority must be low, medium, or high' });
    }
    task.priority = body.priority;
    changed = true;
  }

  if (body.dueDate !== undefined) {
    const dueDate = parseDate(body.dueDate);
    if (!dueDate) return res.status(400).json({ message: 'A valid dueDate is required' });
    task.dueDate = dueDate;
    changed = true;
  }

  if (typeof body.isCompleted === 'boolean') {
    task.isCompleted = body.isCompleted;
    task.completedAt = body.isCompleted ? new Date() : null;
    changed = true;
  }

  if (!changed) return res.status(400).json({ message: 'Provide at least one valid task field to update' });

  await task.save();
  return res.status(200).json({ task });
}

async function toggleTask(req, res) {
  const task = await Task.findOne({ _id: req.params.id, user: req.userId });
  if (!task) return res.status(404).json({ message: 'Task not found' });

  task.isCompleted = !task.isCompleted;
  task.completedAt = task.isCompleted ? new Date() : null;
  await task.save();
  return res.status(200).json({ task });
}

async function deleteTask(req, res) {
  const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.userId });
  if (!task) return res.status(404).json({ message: 'Task not found' });
  return res.status(200).json({ message: 'Task deleted', id: req.params.id });
}

module.exports = { getTasks, createTask, updateTask, toggleTask, deleteTask };
