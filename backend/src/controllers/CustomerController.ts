import { NextFunction, Request, Response } from 'express'
import { CustomerService } from '../services/CustomerService'

export class CustomerController {
  private customerService: CustomerService

  constructor() {
    this.customerService = new CustomerService()
  }

  async list(req: Request, res: Response, next: NextFunction): Promise<void> {
    const page  = Math.max(1, parseInt(req.query.page  as string) || 1)
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 10))

    try {
      const result = await this.customerService.listCustomers(page, limit)
      res.status(200).json(result)
    } catch (error) {
      next(error)
    }
  }

  async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    const { fullName, emails, phones } = req.body
    try {
      const customer = await this.customerService.createCustomer({ fullName, emails, phones })
      res.status(201).json(customer)
    } catch (error) {
      next(error)
    }
  }

  async get(req: Request, res: Response, next: NextFunction): Promise<void> {
    const { id } = req.params
    try {
      const customer = await this.customerService.getCustomer(id)
      res.status(200).json(customer)
    } catch (error) {
      next(error)
    }
  }

  async update(req: Request, res: Response, next: NextFunction): Promise<void> {
    const { id } = req.params
    const { fullName, emails, phones } = req.body
    try {
      const customer = await this.customerService.updateCustomer({ id, fullName, emails, phones })
      res.status(200).json(customer)
    } catch (error) {
      next(error)
    }
  }

  async delete(req: Request, res: Response, next: NextFunction): Promise<void> {
    const { id } = req.params
    try {
      const result = await this.customerService.deleteCustomer(id)
      res.status(200).json(result)
    } catch (error) {
      next(error)
    }
  }
}
