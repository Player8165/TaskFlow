import { getDashboardSummary } from '../services/dashboard.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getDashboard = asyncHandler(async (req, res) => {
  const data = await getDashboardSummary(req.user);
  res.status(200).json({ success: true, data });
});