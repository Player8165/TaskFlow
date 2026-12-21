import mongoose from 'mongoose';

const activityLogSchema = new mongoose.Schema(
  {
    actor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    action: {
      type: String,
      enum: [
        'TASK_CREATED',
        'TASK_ASSIGNED',
        'STATUS_CHANGED',
        'PRIORITY_CHANGED',
        'TASK_UPDATED',
        'COMMENT_ADDED',
      ],
      required: true,
    },
    taskId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Task',
      required: true,
      index: true,
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {}, // e.g., { from: 'Todo', to: 'In Progress' }
    },
    timestamp: {
      type: Date,
      default: Date.now,
      immutable: true,
    },
  },
  { versionKey: false }
);

// Prevent updates to activity logs at the schema level
activityLogSchema.pre(['updateOne', 'findOneAndUpdate'], function () {
  throw new Error('Activity history is immutable and cannot be modified.');
});

activityLogSchema.index({ taskId: 1, timestamp: -1 });

export default mongoose.model('ActivityLog', activityLogSchema);