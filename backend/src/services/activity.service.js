import ActivityLog from '../models/ActivityLog.js';

export const logActivity = async ({ actorId, action, taskId, metadata = {} }) => {
  return ActivityLog.create({
    actor: actorId,
    action,
    taskId,
    metadata,
  });
};

export const getTaskActivity = async (taskId) => {
  return ActivityLog.find({ taskId })
    .populate('actor', 'name email role avatar')
    .sort({ timestamp: -1 })
    .lean();
};