import User from "../models/User.js"
export const getUsers = async (req, res) => {
    try{
        const users = await User.find().select("-password").lean()
        if(!users.length){
            return res.status(400).json({
                message : "no users found"
            })
        }
        res.json(users)
    } catch (err){
        res.status(500).json({
            message: err.message
        })
    }
}