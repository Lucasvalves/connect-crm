import { ICreate, IUpdate } from '../interfaces/ContactInterfaces'
import { ContactRepository } from '../repositories/ContactRepository'

export class ContactService {
  private contactRepository: ContactRepository

  constructor() {
    this.contactRepository = new ContactRepository()
  }

  async listContacts(page = 1, limit = 10) {
    return this.contactRepository.findAll({ page, limit })
  }

  async getContact(id: string) {
    const result = await this.contactRepository.findById(id)
    if (!result) throw new Error('Contact not found')
    return result
  }

  async createContact({ fullName, customerId, emails, phones }: ICreate) {
    return this.contactRepository.create({ fullName, customerId, emails, phones })
  }

  async updateContact({ id, fullName, emails, phones }: IUpdate) {
    const existingContact = await this.contactRepository.findById(id)
    if (!existingContact) throw new Error('Contact not found')
    return this.contactRepository.update({ id, fullName, emails, phones })
  }

  async deleteContact(id: string) {
    const existingContact = await this.contactRepository.findById(id)
    if (!existingContact) throw new Error('Contact not found')
    return this.contactRepository.delete(id)
  }
}
