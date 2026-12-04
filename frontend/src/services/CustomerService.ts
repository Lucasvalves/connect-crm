import { api } from '@/api/api'
import { type ICustomer, type IPaginated } from '@/interfaces'

export class CustomerService {
  async list(page = 1, limit = 10): Promise<IPaginated<ICustomer>> {
    const response = await api.get('/customers', { params: { page, limit } })
    return response.data
  }

  async listAll(): Promise<ICustomer[]> {
    const response = await api.get('/customers', { params: { page: 1, limit: 1000 } })
    return response.data.data
  }

  async create(data: ICustomer): Promise<ICustomer> {
    const response = await api.post('/customers', data)
    return response.data
  }

  async get(id: string): Promise<ICustomer> {
    const response = await api.get(`/customers/${id}`)
    return response.data
  }

  async update(id: string, data: ICustomer): Promise<ICustomer> {
    const response = await api.put(`/customers/${id}`, data)
    return response.data
  }

  async delete(id: string): Promise<void> {
    await api.delete(`/customers/${id}`)
  }
}
