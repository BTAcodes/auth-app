import express from "express"
import { getUsers } from "../controller/userController.js"
import verifyJWT from "../middleware/verifyJWT.js"

const userRoute = express.Router()
userRoute.use(verifyJWT)
userRoute.route('/').get(getUsers)

export default userRoute