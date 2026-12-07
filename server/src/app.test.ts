import {describe,it,expect} from 'vitest';
import request from 'supertest';
import {app} from './app.js';
describe('API foundation',()=>{it('returns health status',async()=>{const response=await request(app).get('/api/health');expect(response.status).toBe(200);expect(response.body).toEqual({status:'ok'});});it('returns JSON for unknown routes',async()=>{const response=await request(app).get('/missing');expect(response.status).toBe(404);expect(response.body.error).toBe('Not found');});});
