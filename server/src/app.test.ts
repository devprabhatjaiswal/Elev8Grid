
import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { app, createApp } from './app.js';

describe('API foundation', () => {
  it('returns health status', async () => {
    const response = await request(app)
      .get('/api/health');

    expect(response.status).toBe(200);

    expect(response.body).toEqual({
      status: 'ok',
    });
  });

  it('returns JSON for unknown routes', async () => {
    const response = await request(app)
      .get('/missing');

    expect(response.status).toBe(404);

    expect(response.body.error).toBe('Not found');
  });
});

describe('Database health API', () => {
  it('returns success when database is available', async () => {
    const testApp = createApp(async () => {});

    const response = await request(testApp)
      .get('/api/health/db');

    expect(response.status).toBe(200);

    expect(response.body).toEqual({
      status: 'ok',
    });
  });

  it('returns 503 when database is unavailable', async () => {
    const testApp = createApp(async () => {
      throw new Error('Secret database connection details');
    });

    const response = await request(testApp)
      .get('/api/health/db');

    expect(response.status).toBe(503);

    expect(response.body).toEqual({
      status: 'unavailable',
    });

    expect(response.text).not.toContain(
      'Secret database connection details'
    );
  });
});
