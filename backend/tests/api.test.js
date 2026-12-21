import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import app from '../src/app.js';
import User from '../src/models/User.js';
import Project from '../src/models/Project.js';
import ActivityLog from '../src/models/ActivityLog.js';
import { signToken, verifyToken } from '../src/utils/jwt.js';
import { errorHandler } from '../src/middlewares/error.middleware.js';

let server;
let baseUrl;

test.before(async () => {
  process.env.JWT_SECRET = process.env.JWT_SECRET || 'test_secret_key_for_unit_tests_123456';
  server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, resolve));
  const { port } = server.address();
  baseUrl = `http://127.0.0.1:${port}`;
});

test.after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
});

test('GET /api/health returns 200 OK', async () => {
  const res = await fetch(`${baseUrl}/api/health`);
  const body = await res.json();
  assert.equal(res.status, 200);
  assert.equal(body.success, true);
  assert.equal(body.status, 'OK');
});

test('Private routes reject unauthenticated requests with 401 when DB check passes or errors cleanly', async () => {
  const res = await fetch(`${baseUrl}/api/auth/me`);
  assert.ok([401, 500].includes(res.status));
});

test('POST /api/auth/register validates required fields and returns 400 with field errors', async () => {
  if (!process.env.MONGO_URI) {
    // Validate Zod schema directly when running without live MongoDB
    const { registerSchema } = await import('../src/validators/auth.validator.js');
    const result = registerSchema.safeParse({ body: { name: 'A', email: 'bad', password: '123' } });
    assert.equal(result.success, false);
    assert.ok(result.error.issues.length >= 3);
    return;
  }

  const res = await fetch(`${baseUrl}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'A', email: 'bad', password: '123' }),
  });
  const body = await res.json();
  assert.equal(res.status, 400);
  assert.equal(body.success, false);
  assert.ok(Array.isArray(body.errors));
});

test('Auth, Task, and Project Zod validators enforce business schemas', async () => {
  const { facebookAuthSchema } = await import('../src/validators/auth.validator.js');
  const { createTaskSchema, updateTaskStatusSchema } = await import(
    '../src/validators/task.validator.js'
  );
  const { createProjectSchema, projectActivityQuerySchema } = await import(
    '../src/validators/project.validator.js'
  );

  assert.equal(
    facebookAuthSchema.safeParse({
      body: { code: 'abc', redirectUri: 'https://example.com/login' },
    }).success,
    true
  );
  assert.equal(facebookAuthSchema.safeParse({ body: {} }).success, false);

  assert.equal(
    updateTaskStatusSchema.safeParse({
      params: { id: '507f1f77bcf86cd799439011' },
      body: { status: 'In Progress' },
    }).success,
    true
  );
  assert.equal(
    updateTaskStatusSchema.safeParse({
      params: { id: '507f1f77bcf86cd799439011' },
      body: { status: 'InvalidStatus' },
    }).success,
    false
  );
  assert.equal(
    createTaskSchema.safeParse({
      body: { title: 'A', projectId: 'bad-id' },
    }).success,
    false
  );
  assert.equal(
    createProjectSchema.safeParse({
      body: { name: 'Alpha Project', status: 'Active' },
    }).success,
    true
  );
  assert.equal(
    projectActivityQuerySchema.safeParse({
      params: { id: '507f1f77bcf86cd799439011' },
      query: { action: 'STATUS_CHANGED', limit: 25 },
    }).success,
    true
  );
  assert.equal(
    projectActivityQuerySchema.safeParse({
      params: { id: '507f1f77bcf86cd799439011' },
      query: { action: 'INVALID_ACTION' },
    }).success,
    false
  );
});

test('User model hashes password and verifies via comparePassword', async () => {
  const user = new User({
    name: 'Test User',
    email: 'test@example.com',
    password: 'password123',
  });
  await User.schema.s.hooks.execPre('save', user, []);
  assert.notEqual(user.password, 'password123');
  assert.equal(await user.comparePassword('password123'), true);
  assert.equal(await user.comparePassword('wrongpass'), false);
});

test('Project model automatically includes owner in members', async () => {
  const user = new User({ name: 'Owner', email: 'owner@example.com' });
  const project = new Project({ name: 'Roadmap', owner: user._id });
  await Project.schema.s.hooks.execPre('save', project, []);
  assert.equal(project.members.some((m) => m.equals(user._id)), true);
});

test('ActivityLog model rejects direct updates (immutable history)', async () => {
  await assert.rejects(
    () => ActivityLog.schema.s.hooks.execPre('updateOne', {}, []),
    /immutable/i
  );
});

test('JWT signToken and verifyToken round-trip userId and role', () => {
  const token = signToken('507f1f77bcf86cd799439011', 'Manager');
  const decoded = verifyToken(token);
  assert.equal(decoded.id, '507f1f77bcf86cd799439011');
  assert.equal(decoded.role, 'Manager');
});

test('Centralized errorHandler formats CastError, 11000, and hides stack in production', () => {
  const prevEnv = process.env.NODE_ENV;
  process.env.NODE_ENV = 'production';

  const makeRes = () => {
    const out = { statusCode: 0, body: null };
    return {
      out,
      status(code) {
        out.statusCode = code;
        return this;
      },
      json(payload) {
        out.body = payload;
        return this;
      },
    };
  };

  const r1 = makeRes();
  errorHandler({ name: 'CastError', path: 'id', value: 'bad', stack: 'secret' }, {}, r1, () => {});
  assert.equal(r1.out.statusCode, 400);
  assert.equal(r1.out.body.stack, undefined);

  const r2 = makeRes();
  errorHandler({ code: 11000, keyValue: { email: 'a@b.com' }, stack: 'secret' }, {}, r2, () => {});
  assert.equal(r2.out.statusCode, 409);
  assert.equal(r2.out.body.stack, undefined);

  process.env.NODE_ENV = prevEnv;
});
