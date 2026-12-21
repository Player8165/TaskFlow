import * as projectService from '../services/project.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const createProject = asyncHandler(async (req, res) => {
  const project = await projectService.createProject(req.body, req.user);
  res.status(201).json({ success: true, data: { project } });
});

export const listProjects = asyncHandler(async (req, res) => {
  const result = await projectService.listProjects(req.query, req.user);
  res.status(200).json({ success: true, data: result });
});

export const getProjectById = asyncHandler(async (req, res) => {
  const project = await projectService.getProjectById(req.params.id, req.user);
  res.status(200).json({ success: true, data: { project } });
});

export const updateProject = asyncHandler(async (req, res) => {
  const project = await projectService.updateProject(req.params.id, req.body, req.user);
  res.status(200).json({ success: true, data: { project } });
});

export const addMember = asyncHandler(async (req, res) => {
  const project = await projectService.addProjectMember(
    req.params.id,
    req.body.userId,
    req.user
  );
  res.status(200).json({ success: true, data: { project } });
});

export const removeMember = asyncHandler(async (req, res) => {
  const project = await projectService.removeProjectMember(
    req.params.id,
    req.params.userId,
    req.user
  );
  res.status(200).json({ success: true, data: { project } });
});

export const deleteProject = asyncHandler(async (req, res) => {
  const summary = await projectService.deleteProject(req.params.id, req.user);
  res.status(200).json({
    success: true,
    message: 'Project and its related tasks were deleted safely.',
    data: summary,
  });
});

export const getProjectActivity = asyncHandler(async (req, res) => {
  const activity = await projectService.getProjectActivity(
    req.params.id,
    req.query,
    req.user
  );
  res.status(200).json({ success: true, data: { activity } });
});