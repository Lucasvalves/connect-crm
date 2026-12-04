import { api } from '@/api/api'
import { type IContact, type IPaginated } from '@/interfaces'

export class ContactService {
  async list(page = 1, limit = 10): Promise<IPaginated<IContact>> {
    const response = await api.get('/contacts', { params: { page, limit } })
    return response.data
  }

  async create(data: IContact): Promise<IContact> {
    const response = await api.post('/contacts', data)
    return response.data
  }

  async get(id: string): Promise<IContact> {
    const response = await api.get(`/contacts/${id}`)
    return response.data
  }

  async update(id: string, data: IContact): Promise<IContact> {
    const response = await api.put(`/contacts/${id}`, data)
    return response.data
  }

  async delete(id: string): Promise<void> {
    await api.delete(`/contacts/${id}`)
  }
}
