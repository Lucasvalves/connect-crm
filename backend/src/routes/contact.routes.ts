import { Router } from 'express'
import { ContactController } from '../controllers/ContactController'
import { AuthMiddleware } from '../middleware/AuthMiddleware'
import { validate } from '../middleware/validate'
import { createContactSchema, updateContactSchema } from '../schemas/contact.schema'

export class ContactRoutes {
  private router: Router
  private contactController: ContactController
  private authMiddleware: AuthMiddleware

  constructor() {
    this.router = Router()
    this.contactController = new ContactController()
    this.authMiddleware = new AuthMiddleware()
  }

  getRoutes(): Router {
    this.router.post(
      '/',
      this.authMiddleware.handle.bind(this.authMiddleware),
      validate(createContactSchema),
      this.contactController.create.bind(this.contactController)
    )
    this.router.get(
      '/',
      this.authMiddleware.handle.bind(this.authMiddleware),
      this.contactController.list.bind(this.contactController)
    )
    this.router.get(
      '/:id',
      this.authMiddleware.handle.bind(this.authMiddleware),
      this.contactController.get.bind(this.contactController)
    )
    this.router.put(
      '/:id',
      this.authMiddleware.handle.bind(this.authMiddleware),
      validate(updateContactSchema),
      this.contactController.update.bind(this.contactController)
    )
    this.router.delete(
      '/:id',
      this.authMiddleware.handle.bind(this.authMiddleware),
      this.contactController.delete.bind(this.contactController)
    )

    return this.router
  }
}
