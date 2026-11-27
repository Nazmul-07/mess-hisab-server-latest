import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { app } from '../src/app.js';

describe('API validation', () => {
  it('rejects an invalid member ObjectId', async () => {
    const response = await request(app).get('/api/v1/members/not-an-id');
    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
  });

  it('rejects missing member fields', async () => {
    const response = await request(app).post('/api/v1/members').send({});
    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
  });

  it('returns a consistent 404 response', async () => {
    const response = await request(app).get('/api/v1/unknown');
    expect(response.status).toBe(404);
    expect(response.body).toMatchObject({ success: false, message: 'Route not found' });
  });

  it('rejects invalid expense custom shares', async () => {
    const response = await request(app).post('/api/v1/expenses').send({
      title: 'Rent',
      category: 'RENT',
      amountPaisa: 100,
      expenseDate: '2026-11-01',
      allocationMethod: 'CUSTOM',
      paymentSource: 'CASHBOX',
      paymentMethod: 'CASH',
      customShares: [{ memberId: '507f1f77bcf86cd799439011', amountPaisa: 99 }],
    });
    expect(response.status).toBe(400);
  });
});
