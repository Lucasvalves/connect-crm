import { Router } from 'express'
import { AuthController } from '../controllers/AuthController'
import { validate } from '../middleware/validate'
import { loginSchema, registerSchema } from '../schemas/auth.schema'

export class AuthRoutes {
  private router: Router
  private authController: AuthController

  constructor() {
    this.router = Router()
    this.authController = new AuthController()
  }

  getRoutes(): Router {
    this.router.post(
      '/register',
      validate(registerSchema),
      this.authController.register.bind(this.authController)
    )
    this.router.post(
      '/login',
      validate(loginSchema),
      this.authController.login.bind(this.authController)
    )
    return this.router
  }
}
