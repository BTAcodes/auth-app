import express from 'express'
import { login, register, refresh, logout } from '../controller/authController.js'

const authRouter = express.Router()

authRouter.route('/register').post(register)
authRouter.route('/login').post(login)
authRouter.route('/refresh').get(refresh)
authRouter.route('/logout').post(logout)

export default authRouter