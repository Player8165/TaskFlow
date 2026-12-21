import { z } from 'zod';

export const registerSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100),
    email: z.string().trim().email('Valid email is required').toLowerCase(),
    password: z
      .string()
      .min(6, 'Password must be at least 6 characters')
      .max(128),
    // Optional: allow role only if you want demo testing, otherwise default to Member in service
  }),
});

export const loginSchema = z.object({
  body: z.object({
    email: z.string().trim().email('Valid email is required').toLowerCase(),
    password: z.string().min(1, 'Password is required'),
  }),
});

export const googleAuthSchema = z.object({
  body: z.object({
    credential: z.string().min(1, 'Google ID token (credential) is required'),
  }),
});

export const facebookAuthSchema = z.object({
  body: z
    .object({
      accessToken: z.string().min(1).optional(),
      code: z.string().min(1).optional(),
      redirectUri: z.string().url().optional(),
    })
    .refine(
      (data) => Boolean(data.accessToken) || (Boolean(data.code) && Boolean(data.redirectUri)),
      { message: 'Either accessToken or both code and redirectUri are required.' }
    ),
});

export const updateProfileSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100).optional(),
    avatar: z.string().url('Avatar must be a valid URL').or(z.literal('')).optional(),
    currentPassword: z.string().min(6).optional(),
    newPassword: z.string().min(6, 'New password must be at least 6 characters').optional(),
  }),
});

export const createTeamMemberSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100),
    email: z.string().trim().email('Valid email is required').toLowerCase(),
    role: z.enum(['Admin', 'Manager', 'Member']).optional().default('Member'),
  }),
});

export const userIdParamSchema = z.object({
  params: z.object({
    id: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid user ID format'),
  }),
});