import { describe, it, expect, vi, beforeEach } from 'vitest'
import request from 'supertest'
import { app } from '../server'

// ── mock Prisma ──────────────────────────────────────────────────────────────
vi.mock('../database/prisma', () => ({
  prisma: {
    customer: {
      findMany:  vi.fn(),
      findUnique: vi.fn(),
      create:    vi.fn(),
      update:    vi.fn(),
      delete:    vi.fn(),
    },
    customerEmail: {
      findMany: vi.fn(),
      create:   vi.fn(),
      update:   vi.fn(),
      delete:   vi.fn(),
    },
    customerPhone: {
      findMany: vi.fn(),
      create:   vi.fn(),
      update:   vi.fn(),
      delete:   vi.fn(),
    },
  },
}))

// ── mock AuthMiddleware — bypass JWT in tests ────────────────────────────────
vi.mock('../middleware/AuthMiddleware', () => ({
  AuthMiddleware: vi.fn().mockImplementation(() => ({
    handle: (_req: any, _res: any, next: any) => next(),
  })),
}))

import { prisma } from '../database/prisma'

const BASE_CUSTOMER = {
  id: 'cust-1',
  fullName: 'Lucas Veloso',
  createdAt: new Date().toISOString(),
  emails: [{ id: 'e-1', email: 'lucas@example.com', customerId: 'cust-1' }],
  phones: [{ id: 'p-1', phone: '71999990000', customerId: 'cust-1' }],
  contacts: [],
}

beforeEach(() => vi.clearAllMocks())

describe('GET /customers', () => {
  it('returns list of customers', async () => {
    vi.mocked(prisma.customer.findMany).mockResolvedValue([BASE_CUSTOMER] as any)

    const res = await request(app).get('/customers')

    expect(res.status).toBe(200)
    expect(res.body).toHaveLength(1)
    expect(res.body[0].fullName).toBe('Lucas Veloso')
  })

  it('returns empty array when no customers', async () => {
    vi.mocked(prisma.customer.findMany).mockResolvedValue([])

    const res = await request(app).get('/customers')

    expect(res.status).toBe(200)
    expect(res.body).toEqual([])
  })
})

describe('GET /customers/:id', () => {
  it('returns customer when found', async () => {
    vi.mocked(prisma.customer.findUnique).mockResolvedValue(BASE_CUSTOMER as any)

    const res = await request(app).get('/customers/cust-1')

    expect(res.status).toBe(200)
    expect(res.body.id).toBe('cust-1')
  })

  it('returns 400 when customer not found', async () => {
    vi.mocked(prisma.customer.findUnique).mockResolvedValue(null)

    const res = await request(app).get('/customers/non-existent')

    expect(res.status).toBe(400)
    expect(res.body.message).toBe('Customer not found')
  })
})

describe('POST /customers', () => {
  it('creates customer and returns 201', async () => {
    vi.mocked(prisma.customer.create).mockResolvedValue(BASE_CUSTOMER as any)

    const res = await request(app)
      .post('/customers')
      .send({
        fullName: 'Lucas Veloso',
        emails: [{ email: 'lucas@example.com' }],
        phones: [{ phone: '71999990000' }],
      })

    expect(res.status).toBe(201)
    expect(res.body.fullName).toBe('Lucas Veloso')
    expect(prisma.customer.create).toHaveBeenCalledOnce()
  })
})

describe('DELETE /customers/:id', () => {
  it('deletes customer and returns 200', async () => {
    vi.mocked(prisma.customer.findUnique).mockResolvedValue(BASE_CUSTOMER as any)
    vi.mocked(prisma.customer.delete).mockResolvedValue(BASE_CUSTOMER as any)

    const res = await request(app).delete('/customers/cust-1')

    expect(res.status).toBe(200)
    expect(prisma.customer.delete).toHaveBeenCalledWith({ where: { id: 'cust-1' } })
  })

  it('returns 400 when trying to delete non-existent customer', async () => {
    vi.mocked(prisma.customer.findUnique).mockResolvedValue(null)

    const res = await request(app).delete('/customers/non-existent')

    expect(res.status).toBe(400)
    expect(res.body.message).toBe('Customer not found')
  })
})
