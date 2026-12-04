import { NextFunction, Request, Response } from 'express'
import { ContactService } from '../services/ContactService'

export class ContactController {
  private contactService: ContactService

  constructor() {
    this.contactService = new ContactService()
  }

  async list(req: Request, res: Response, next: NextFunction): Promise<void> {
    const page  = Math.max(1, parseInt(req.query.page  as string) || 1)
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 10))

    try {
      const contacts = await this.contactService.listContacts(page, limit)
      res.status(200).json(contacts)
    } catch (error) {
      next(error)
    }
  }

  async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    const { fullName, customerId, emails, phones } = req.body
    try {
      const contact = await this.contactService.createContact({ fullName, customerId, emails, phones })
      res.status(201).json(contact)
    } catch (error) {
      next(error)
    }
  }

  async get(req: Request, res: Response, next: NextFunction): Promise<void> {
    const { id } = req.params
    try {
      const contact = await this.contactService.getContact(id)
      res.status(200).json(contact)
    } catch (error) {
      next(error)
    }
  }

  async update(req: Request, res: Response, next: NextFunction): Promise<void> {
    const { fullName, emails, phones } = req.body
    const { id } = req.params
    try {
      const contact = await this.contactService.updateContact({ id, fullName, emails, phones })
      res.status(200).json(contact)
    } catch (error) {
      next(error)
    }
  }

  async delete(req: Request, res: Response, next: NextFunction): Promise<void> {
    const { id } = req.params
    try {
      const result = await this.contactService.deleteContact(id)
      res.status(200).json(result)
    } catch (error) {
      next(error)
    }
  }
}
