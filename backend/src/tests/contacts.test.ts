import { describe, it, expect, vi, beforeEach } from 'vitest'
import request from 'supertest'
import { app } from '../server'

vi.mock('../database/prisma', () => ({
  prisma: {
    contact: {
      findMany:   vi.fn(),
      findUnique: vi.fn(),
      create:     vi.fn(),
      update:     vi.fn(),
      delete:     vi.fn(),
      count:      vi.fn(),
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

vi.mock('../middleware/AuthMiddleware', () => ({
  AuthMiddleware: vi.fn().mockImplementation(() => ({
    handle: (_req: any, _res: any, next: any) => next(),
  })),
}))

import { prisma } from '../database/prisma'

const CUSTOMER_ID = '123e4567-e89b-12d3-a456-426614174000'
const CONTACT_ID  = '223e4567-e89b-12d3-a456-426614174001'

const BASE_CONTACT = {
  id: CONTACT_ID,
  fullName: 'Maria Silva',
  customerId: CUSTOMER_ID,
  emails: [{ id: 'ce-1', email: 'maria@example.com', contactId: CONTACT_ID }],
  phones: [{ id: 'cp-1', phone: '71988880000', contactId: CONTACT_ID }],
  customer: { id: CUSTOMER_ID, fullName: 'Lucas Veloso', createdAt: new Date().toISOString() },
}

beforeEach(() => vi.clearAllMocks())

describe('GET /contacts', () => {
  it('returns paginated list of contacts', async () => {
    vi.mocked(prisma.contact.findMany).mockResolvedValue([BASE_CONTACT] as any)
    vi.mocked(prisma.contact.count).mockResolvedValue(1)

    const res = await request(app).get('/contacts')

    expect(res.status).toBe(200)
    expect(res.body.data).toHaveLength(1)
    expect(res.body.data[0].fullName).toBe('Maria Silva')
    expect(res.body.meta).toMatchObject({ total: 1, page: 1, limit: 10, totalPages: 1 })
  })

  it('returns empty data array when no contacts', async () => {
    vi.mocked(prisma.contact.findMany).mockResolvedValue([])
    vi.mocked(prisma.contact.count).mockResolvedValue(0)

    const res = await request(app).get('/contacts')

    expect(res.status).toBe(200)
    expect(res.body.data).toEqual([])
    expect(res.body.meta.total).toBe(0)
  })
})

describe('GET /contacts/:id', () => {
  it('returns contact when found', async () => {
    vi.mocked(prisma.contact.findUnique).mockResolvedValue(BASE_CONTACT as any)

    const res = await request(app).get(`/contacts/${CONTACT_ID}`)

    expect(res.status).toBe(200)
    expect(res.body.id).toBe(CONTACT_ID)
    expect(res.body.customer.id).toBe(CUSTOMER_ID)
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
        customerId: CUSTOMER_ID,
        emails: [{ email: 'maria@example.com' }],
        phones: [{ phone: '71988880000' }],
      })

    expect(res.status).toBe(201)
    expect(res.body.customerId).toBe(CUSTOMER_ID)
    expect(prisma.contact.create).toHaveBeenCalledOnce()
  })
})

describe('DELETE /contacts/:id', () => {
  it('deletes contact and returns 200', async () => {
    vi.mocked(prisma.contact.findUnique).mockResolvedValue(BASE_CONTACT as any)
    vi.mocked(prisma.contact.delete).mockResolvedValue(BASE_CONTACT as any)

    const res = await request(app).delete(`/contacts/${CONTACT_ID}`)

    expect(res.status).toBe(200)
    expect(prisma.contact.delete).toHaveBeenCalledWith({ where: { id: CONTACT_ID } })
  })

  it('returns 400 when trying to delete non-existent contact', async () => {
    vi.mocked(prisma.contact.findUnique).mockResolvedValue(null)

    const res = await request(app).delete('/contacts/non-existent')

    expect(res.status).toBe(400)
    expect(res.body.message).toBe('Contact not found')
  })
})
