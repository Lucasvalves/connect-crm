import { ICreate, IUpdate } from '../interfaces/CustomerInterfaces'
import { CustomerRepository } from '../repositories/CustomerRepository'

export class CustomerService {
  private customerRepository: CustomerRepository

  constructor() {
    this.customerRepository = new CustomerRepository()
  }

  async listCustomers(page = 1, limit = 10) {
    return this.customerRepository.findAll({ page, limit })
  }

  async getCustomer(id: string) {
    const result = await this.customerRepository.findById(id)
    if (!result) throw new Error('Customer not found')
    return result
  }

  async createCustomer({ fullName, emails, phones }: ICreate) {
    return this.customerRepository.create({ fullName, emails, phones })
  }

  async updateCustomer({ id, fullName, emails, phones }: IUpdate) {
    const existingCustomer = await this.customerRepository.findById(id)
    if (!existingCustomer) throw new Error('Customer not found')
    return this.customerRepository.update({ id, fullName, emails, phones })
  }

  async deleteCustomer(id: string) {
    const existingCustomer = await this.customerRepository.findById(id)
    if (!existingCustomer) throw new Error('Customer not found')
    return this.customerRepository.delete(id)
  }
}
