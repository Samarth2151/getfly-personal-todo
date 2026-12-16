import api from './axios.js';

function cleanParams({ search, priority, status, sort } = {}) {
  return {
    ...(search?.trim() ? { search: search.trim() } : {}),
    ...(priority && priority !== 'all' ? { priority } : {}),
    ...(status && status !== 'all' ? { status } : {}),
    ...(sort && sort !== 'newest' ? { sort } : {}),
  };
}

export async function getTasks(filters) {
  const { data } = await api.get('/tasks', { params: cleanParams(filters) });
  return { tasks: data.tasks || [], stats: data.stats || {} };
}

export async function createTask(payload) {
  const { data } = await api.post('/tasks', payload);
  return data.task;
}

export async function updateTask(id, payload) {
  const { data } = await api.put(`/tasks/${encodeURIComponent(id)}`, payload);
  return data.task;
}

export async function toggleTask(id) {
  const { data } = await api.patch(`/tasks/${encodeURIComponent(id)}/toggle`);
  return data.task;
}

export async function deleteTask(id) {
  const { data } = await api.delete(`/tasks/${encodeURIComponent(id)}`);
  return data;
}
