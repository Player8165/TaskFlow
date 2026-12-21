import Project from '../models/Project.js';
import Task from '../models/Task.js';

export const getDashboardSummary = async (user) => {
  const projectFilter =
    user.role === 'Admin' ? {} : { $or: [{ owner: user._id }, { members: user._id }] };

  const accessibleProjects = await Project.find(projectFilter).select('_id status').lean();
  const projectIds = accessibleProjects.map((p) => p._id);

  const totalProjects = accessibleProjects.length;
  const activeProjects = accessibleProjects.filter((p) => p.status === 'Active').length;

  const now = new Date();
  const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  const closedStatuses = ['Completed', 'Cancelled'];

  const [
    myOpenTasks,
    overdueTasks,
    upcomingTasks,
    statusAgg,
    priorityAgg,
    teamSummary,
  ] = await Promise.all([
    Task.countDocuments({
      assignedTo: user._id,
      status: { $nin: closedStatuses },
    }),

    Task.countDocuments({
      projectId: { $in: projectIds },
      ...(user.role === 'Member' ? { assignedTo: user._id } : {}),
      status: { $nin: closedStatuses },
      dueDate: { $lt: now },
    }),

    Task.find({
      assignedTo: user._id,
      status: { $nin: closedStatuses },
      dueDate: { $gte: now, $lte: nextWeek },
    })
      .populate('projectId', 'name')
      .sort({ dueDate: 1 })
      .limit(8)
      .lean(),

    Task.aggregate([
      { $match: { projectId: { $in: projectIds } } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),

    Task.aggregate([
      { $match: { projectId: { $in: projectIds } } },
      { $group: { _id: '$priority', count: { $sum: 1 } } },
    ]),

    // Team-level breakdown only for Managers & Admins
    user.role === 'Admin' || user.role === 'Manager'
      ? Task.aggregate([
          { $match: { projectId: { $in: projectIds }, assignedTo: { $ne: null } } },
          {
            $group: {
              _id: '$assignedTo',
              totalTasks: { $sum: 1 },
              completedTasks: {
                $sum: { $cond: [{ $eq: ['$status', 'Completed'] }, 1, 0] },
              },
              overdueTasks: {
                $sum: {
                  $cond: [
                    {
                      $and: [
                        { $not: [{ $in: ['$status', closedStatuses] }] },
                        { $lt: ['$dueDate', now] },
                      ],
                    },
                    1,
                    0,
                  ],
                },
              },
            },
          },
          {
            $lookup: {
              from: 'users',
              localField: '_id',
              foreignField: '_id',
              as: 'member',
            },
          },
          { $unwind: '$member' },
          {
            $project: {
              _id: 0,
              userId: '$member._id',
              name: '$member.name',
              email: '$member.email',
              role: '$member.role',
              totalTasks: 1,
              completedTasks: 1,
              overdueTasks: 1,
            },
          },
          { $sort: { totalTasks: -1 } },
        ])
      : Promise.resolve(null),
  ]);

  const toMap = (arr) =>
    arr.reduce((acc, item) => {
      acc[item._id] = item.count;
      return acc;
    }, {});

  return {
    cards: {
      totalProjects,
      activeProjects,
      myOpenTasks,
      overdueTasks,
    },
    countsByStatus: toMap(statusAgg),
    countsByPriority: toMap(priorityAgg),
    upcomingTasks,
    ...(teamSummary && { teamSummary }),
  };
};