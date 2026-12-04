import { describe, it, expect, vi, beforeEach } from 'vitest'
import request from 'supertest'
import { app } from '../server'

vi.mock('../database/prisma', () => ({
  prisma: {
    customer: {
      findMany:   vi.fn(),
      findUnique: vi.fn(),
      create:     vi.fn(),
      update:     vi.fn(),
      delete:     vi.fn(),
      count:      vi.fn(),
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

vi.mock('../middleware/AuthMiddleware', () => ({
  AuthMiddleware: vi.fn().mockImplementation(() => ({
    handle: (_req: any, _res: any, next: any) => next(),
  })),
}))

import { prisma } from '../database/prisma'

const CUSTOMER_ID = '123e4567-e89b-12d3-a456-426614174000'

const BASE_CUSTOMER = {
  id: CUSTOMER_ID,
  fullName: 'Lucas Veloso',
  createdAt: new Date().toISOString(),
  emails: [{ id: 'e-1', email: 'lucas@example.com', customerId: CUSTOMER_ID }],
  phones: [{ id: 'p-1', phone: '71999990000', customerId: CUSTOMER_ID }],
  contacts: [],
}

beforeEach(() => vi.clearAllMocks())

describe('GET /customers', () => {
  it('returns paginated list of customers', async () => {
    vi.mocked(prisma.customer.findMany).mockResolvedValue([BASE_CUSTOMER] as any)
    vi.mocked(prisma.customer.count).mockResolvedValue(1)

    const res = await request(app).get('/customers')

    expect(res.status).toBe(200)
    expect(res.body.data).toHaveLength(1)
    expect(res.body.data[0].fullName).toBe('Lucas Veloso')
    expect(res.body.meta).toMatchObject({ total: 1, page: 1, limit: 10, totalPages: 1 })
  })

  it('returns empty data array when no customers', async () => {
    vi.mocked(prisma.customer.findMany).mockResolvedValue([])
    vi.mocked(prisma.customer.count).mockResolvedValue(0)

    const res = await request(app).get('/customers')

    expect(res.status).toBe(200)
    expect(res.body.data).toEqual([])
    expect(res.body.meta.total).toBe(0)
  })

  it('respects page and limit query params', async () => {
    vi.mocked(prisma.customer.findMany).mockResolvedValue([BASE_CUSTOMER] as any)
    vi.mocked(prisma.customer.count).mockResolvedValue(25)

    const res = await request(app).get('/customers?page=2&limit=5')

    expect(res.status).toBe(200)
    expect(res.body.meta).toMatchObject({ total: 25, page: 2, limit: 5, totalPages: 5 })
  })
})

describe('GET /customers/:id', () => {
  it('returns customer when found', async () => {
    vi.mocked(prisma.customer.findUnique).mockResolvedValue(BASE_CUSTOMER as any)

    const res = await request(app).get(`/customers/${CUSTOMER_ID}`)

    expect(res.status).toBe(200)
    expect(res.body.id).toBe(CUSTOMER_ID)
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

    const res = await request(app).delete(`/customers/${CUSTOMER_ID}`)

    expect(res.status).toBe(200)
    expect(prisma.customer.delete).toHaveBeenCalledWith({ where: { id: CUSTOMER_ID } })
  })

  it('returns 400 when trying to delete non-existent customer', async () => {
    vi.mocked(prisma.customer.findUnique).mockResolvedValue(null)

    const res = await request(app).delete('/customers/non-existent')

    expect(res.status).toBe(400)
    expect(res.body.message).toBe('Customer not found')
  })
})

describe('POST /customers — validation', () => {
  it('returns 422 when fullName is missing', async () => {
    const res = await request(app)
      .post('/customers')
      .send({ emails: [{ email: 'a@b.com' }], phones: [{ phone: '71999990000' }] })

    expect(res.status).toBe(422)
    expect(res.body.errors[0].field).toBe('fullName')
  })

  it('returns 422 when email is invalid', async () => {
    const res = await request(app)
      .post('/customers')
      .send({ fullName: 'Lucas', emails: [{ email: 'not-an-email' }], phones: [{ phone: '71999990000' }] })

    expect(res.status).toBe(422)
    expect(res.body.errors[0].field).toBe('emails.0.email')
  })

  it('returns 422 when emails array is empty', async () => {
    const res = await request(app)
      .post('/customers')
      .send({ fullName: 'Lucas', emails: [], phones: [{ phone: '71999990000' }] })

    expect(res.status).toBe(422)
  })
})
