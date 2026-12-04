import { describe, it, expect, vi, beforeEach } from 'vitest'
import request from 'supertest'
import { app } from '../server'

// ── mock Prisma ──────────────────────────────────────────────────────────────
vi.mock('../database/prisma', () => ({
  prisma: {
    contact: {
      findMany:   vi.fn(),
      findUnique: vi.fn(),
      create:     vi.fn(),
      update:     vi.fn(),
      delete:     vi.fn(),
    },
    contactEmail: {
      findMany: vi.fn(),
      create:   vi.fn(),
      update:   vi.fn(),
      delete:   vi.fn(),
    },
    contactPhone: {
      findMany: vi.fn(),
      create:   vi.fn(),
      update:   vi.fn(),
      delete:   vi.fn(),
    },
  },
}))

// ── mock AuthMiddleware ──────────────────────────────────────────────────────
vi.mock('../middleware/AuthMiddleware', () => ({
  AuthMiddleware: vi.fn().mockImplementation(() => ({
    handle: (_req: any, _res: any, next: any) => next(),
  })),
}))

import { prisma } from '../database/prisma'

const BASE_CONTACT = {
  id: 'cont-1',
  fullName: 'Maria Silva',
  customerId: 'cust-1',
  emails: [{ id: 'ce-1', email: 'maria@example.com', contactId: 'cont-1' }],
  phones: [{ id: 'cp-1', phone: '71988880000', contactId: 'cont-1' }],
  customer: { id: 'cust-1', fullName: 'Lucas Veloso', createdAt: new Date().toISOString() },
}

beforeEach(() => vi.clearAllMocks())

describe('GET /contacts', () => {
  it('returns list of contacts', async () => {
    vi.mocked(prisma.contact.findMany).mockResolvedValue([BASE_CONTACT] as any)

    const res = await request(app).get('/contacts')

    expect(res.status).toBe(200)
    expect(res.body).toHaveLength(1)
    expect(res.body[0].fullName).toBe('Maria Silva')
  })

  it('returns empty array when no contacts', async () => {
    vi.mocked(prisma.contact.findMany).mockResolvedValue([])

    const res = await request(app).get('/contacts')

    expect(res.status).toBe(200)
    expect(res.body).toEqual([])
  })
})

describe('GET /contacts/:id', () => {
  it('returns contact when found', async () => {
    vi.mocked(prisma.contact.findUnique).mockResolvedValue(BASE_CONTACT as any)

    const res = await request(app).get('/contacts/cont-1')

    expect(res.status).toBe(200)
    expect(res.body.id).toBe('cont-1')
    expect(res.body.customer.id).toBe('cust-1')
  })

  it('returns 400 when contact not found', async () => {
    vi.mocked(prisma.contact.findUnique).mockResolvedValue(null)

    const res = await request(app).get('/contacts/non-existent')

    expect(res.status).toBe(400)
    expect(res.body.message).toBe('Contact not found')
  })
})

describe('POST /contacts', () => {
  it('creates contact linked to customer and returns 201', async () => {
    vi.mocked(prisma.contact.create).mockResolvedValue(BASE_CONTACT as any)

    const res = await request(app)
      .post('/contacts')
      .send({
        fullName: 'Maria Silva',
        customerId: 'cust-1',
        emails: [{ email: 'maria@example.com' }],
        phones: [{ phone: '71988880000' }],
      })

    expect(res.status).toBe(201)
    expect(res.body.customerId).toBe('cust-1')
    expect(prisma.contact.create).toHaveBeenCalledOnce()
  })
})

describe('DELETE /contacts/:id', () => {
  it('deletes contact and returns 200', async () => {
    vi.mocked(prisma.contact.findUnique).mockResolvedValue(BASE_CONTACT as any)
    vi.mocked(prisma.contact.delete).mockResolvedValue(BASE_CONTACT as any)

    const res = await request(app).delete('/contacts/cont-1')

    expect(res.status).toBe(200)
    expect(prisma.contact.delete).toHaveBeenCalledWith({ where: { id: 'cont-1' } })
  })

  it('returns 400 when trying to delete non-existent contact', async () => {
    vi.mocked(prisma.contact.findUnique).mockResolvedValue(null)

    const res = await request(app).delete('/contacts/non-existent')

    expect(res.status).toBe(400)
    expect(res.body.message).toBe('Contact not found')
  })
})
