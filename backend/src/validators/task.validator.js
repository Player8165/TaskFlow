import { z } from 'zod';

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID format');

const STATUS_ENUM = ['Todo', 'In Progress', 'Review', 'Completed', 'Cancelled'];
const PRIORITY_ENUM = ['Low', 'Medium', 'High', 'Critical'];

export const createTaskSchema = z.object({
  body: z.object({
    title: z.string().trim().min(2, 'Title must be at least 2 characters').max(200),
    description: z.string().trim().max(3000).optional().default(''),
    projectId: objectId,
    assignedTo: objectId.nullable().optional(),
    priority: z.enum(PRIORITY_ENUM).optional().default('Medium'),
    status: z.enum(STATUS_ENUM).optional().default('Todo'),
    dueDate: z.coerce.date().optional(),
    labels: z.array(z.string().trim().min(1).max(30)).max(10).optional().default([]),
  }),
});

export const updateTaskSchema = z.object({
  params: z.object({ id: objectId }),
  body: z.object({
    title: z.string().trim().min(2).max(200).optional(),
    description: z.string().trim().max(3000).optional(),
    assignedTo: objectId.nullable().optional(),
    priority: z.enum(PRIORITY_ENUM).optional(),
    status: z.enum(STATUS_ENUM).optional(),
    dueDate: z.coerce.date().nullable().optional(),
    labels: z.array(z.string().trim().min(1).max(30)).max(10).optional(),
  }),
});

export const updateTaskStatusSchema = z.object({
  params: z.object({ id: objectId }),
  body: z.object({
    status: z.enum(STATUS_ENUM),
  }),
});

export const taskIdParamSchema = z.object({
  params: z.object({ id: objectId }),
});

export const listTasksQuerySchema = z.object({
  query: z.object({
    search: z.string().trim().optional(),
    projectId: objectId.optional(),
    assignedTo: objectId.optional(),
    mine: z.enum(['true', 'false']).optional(),
    status: z.enum(STATUS_ENUM).optional(),
    priority: z.enum(PRIORITY_ENUM).optional(),
    sortBy: z.enum(['createdAt', 'dueDate', 'priority', 'status', 'title']).default('createdAt'),
    order: z.enum(['asc', 'desc']).default('desc'),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(10),
  }),
});

export const createCommentSchema = z.object({
  params: z.object({ id: objectId }),
  body: z.object({
    content: z.string().trim().min(1, 'Comment cannot be empty').max(2000),
  }),
});