import User from '../models/User.js';
import Project from '../models/Project.js';
import Task from '../models/Task.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const listUsers = asyncHandler(async (req, res) => {
  const { search, role } = req.query;
  const filter = {};

  if (role) filter.role = role;
  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
  }

  const users = await User.find(filter)
    .select('name email role avatar authProvider createdAt')
    .sort({ createdAt: -1 })
    .lean();

  res.status(200).json({ success: true, data: { users } });
});

export const createUser = asyncHandler(async (req, res) => {
  const { name, email, role } = req.body;

  const existing = await User.findOne({ email });
  if (existing) {
    throw new AppError('An account with this email already exists.', 409);
  }

  const created = await User.create({
    name,
    email,
    role,
    authProvider: 'local',
  });

  res.status(201).json({
    success: true,
    data: {
      user: {
        _id: created._id,
        name: created.name,
        email: created.email,
        role: created.role,
        avatar: created.avatar,
        authProvider: created.authProvider,
        createdAt: created.createdAt,
      },
    },
  });
});

export const updateUserRole = asyncHandler(async (req, res) => {
  const { role } = req.body;
  const allowedRoles = ['Admin', 'Manager', 'Member'];

  if (!allowedRoles.includes(role)) {
    throw new AppError('Invalid role specified.', 400);
  }

  if (req.params.id === req.user._id.toString()) {
    throw new AppError('You cannot change your own role.', 400);
  }

  const user = await User.findByIdAndUpdate(
    req.params.id,
    { role },
    { new: true, runValidators: true }
  ).select('name email role avatar createdAt');

  if (!user) {
    throw new AppError('User not found.', 404);
  }

  res.status(200).json({ success: true, data: { user } });
});

export const deleteUser = asyncHandler(async (req, res) => {
  if (req.params.id === req.user._id.toString()) {
    throw new AppError('You cannot remove your own account.', 400);
  }

  const user = await User.findById(req.params.id);
  if (!user) {
    throw new AppError('User not found.', 404);
  }

  await Promise.all([
    Project.updateMany({ members: user._id }, { $pull: { members: user._id } }),
    Task.updateMany(
      { assignedTo: user._id, status: { $ne: 'Completed' } },
      { $set: { assignedTo: null } }
    ),
    user.deleteOne(),
  ]);

  res.status(200).json({
    success: true,
    message: 'Team member removed successfully.',
    data: { deletedUserId: req.params.id },
  });
});