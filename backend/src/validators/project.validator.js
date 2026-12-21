import { z } from 'zod';

const objectIdRegex = /^[0-9a-fA-F]{24}$/;
const objectId = z.string().regex(objectIdRegex, 'Invalid ID format');

export const createProjectSchema = z.object({
  body: z
    .object({
      name: z.string().trim().min(2, 'Project name must be at least 2 characters').max(150),
      description: z.string().trim().max(2000).optional().default(''),
      members: z.array(objectId).optional().default([]),
      status: z.enum(['Active', 'On Hold', 'Completed', 'Archived']).optional().default('Active'),
      startDate: z.coerce.date().optional(),
      dueDate: z.coerce.date().optional(),
    })
    .refine(
      (data) => !data.startDate || !data.dueDate || data.dueDate >= data.startDate,
      { message: 'Due date must be on or after start date', path: ['dueDate'] }
    ),
});

export const updateProjectSchema = z.object({
  params: z.object({ id: objectId }),
  body: z
    .object({
      name: z.string().trim().min(2).max(150).optional(),
      description: z.string().trim().max(2000).optional(),
      members: z.array(objectId).optional(),
      status: z.enum(['Active', 'On Hold', 'Completed', 'Archived']).optional(),
      startDate: z.coerce.date().optional(),
      dueDate: z.coerce.date().optional(),
    })
    .refine(
      (data) => !data.startDate || !data.dueDate || data.dueDate >= data.startDate,
      { message: 'Due date must be on or after start date', path: ['dueDate'] }
    ),
});

export const projectIdParamSchema = z.object({
  params: z.object({ id: objectId }),
});

export const projectMemberSchema = z.object({
  params: z.object({ id: objectId }),
  body: z.object({
    userId: objectId,
  }),
});

export const listProjectsQuerySchema = z.object({
  query: z.object({
    search: z.string().trim().optional(),
    status: z.enum(['Active', 'On Hold', 'Completed', 'Archived']).optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(10),
  }),
});

export const projectActivityQuerySchema = z.object({
  params: z.object({ id: objectId }),
  query: z.object({
    action: z
      .enum([
        'TASK_CREATED',
        'TASK_ASSIGNED',
        'STATUS_CHANGED',
        'PRIORITY_CHANGED',
        'TASK_UPDATED',
        'COMMENT_ADDED',
      ])
      .optional(),
    limit: z.coerce.number().int().min(1).max(100).default(50),
  }),
});