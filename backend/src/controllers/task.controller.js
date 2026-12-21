import * as taskService from '../services/task.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const createTask = asyncHandler(async (req, res) => {
  const task = await taskService.createTask(req.body, req.user);
  res.status(201).json({ success: true, data: { task } });
});

export const listTasks = asyncHandler(async (req, res) => {
  const result = await taskService.listTasks(req.query, req.user);
  res.status(200).json({ success: true, data: result });
});

export const getTaskById = asyncHandler(async (req, res) => {
  const task = await taskService.getTaskById(req.params.id, req.user);
  res.status(200).json({ success: true, data: { task } });
});

export const updateTask = asyncHandler(async (req, res) => {
  const task = await taskService.updateTask(req.params.id, req.body, req.user);
  res.status(200).json({ success: true, data: { task } });
});

export const updateTaskStatus = asyncHandler(async (req, res) => {
  const task = await taskService.updateTaskStatus(req.params.id, req.body.status, req.user);
  res.status(200).json({ success: true, data: { task } });
});

export const deleteTask = asyncHandler(async (req, res) => {
  const result = await taskService.deleteTask(req.params.id, req.user);
  res.status(200).json({ success: true, message: 'Task deleted.', data: result });
});

export const addComment = asyncHandler(async (req, res) => {
  const comment = await taskService.addComment(req.params.id, req.body.content, req.user);
  res.status(201).json({ success: true, data: { comment } });
});

export const listComments = asyncHandler(async (req, res) => {
  const comments = await taskService.listComments(req.params.id, req.user);
  res.status(200).json({ success: true, data: { comments } });
});

export const listActivity = asyncHandler(async (req, res) => {
  const activity = await taskService.listTaskActivity(req.params.id, req.user);
  res.status(200).json({ success: true, data: { activity } });
});