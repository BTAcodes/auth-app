import User from "../models/User.js"
import bcrypt from "bcrypt"
import jwt from "jsonwebtoken"

export const register = async (req, res) => {
    try {
        const { first_name, last_name, email, password } = req.body
        const findUser = await User.findOne({ email })
        if (findUser) {
            return res.status(400).json({
                message: "user already exist"
            })
        }
        const hashPassword = await bcrypt.hash(password, 10)
        const user = await User.create({
            first_name,
            last_name,
            email,
            password: hashPassword
        })
        const accessToken = jwt.sign({
            Userinfo:{
                id: user._id
            }
        }, process.env.ACCESS_TOKEN_SECRET,{expiresIn:"15m"});

        const refreshToken = jwt.sign({
            Userinfo:{
                id: user._id
            }
        }, process.env.REFRESH_TOKEN_SECRET,{expiresIn:"7d"} );

        res.cookie("jwt", refreshToken, {
            httpOnly: true,
            secure: true,
            sameSite: "None",
            maxAge: 7 * 24 * 60 * 60 * 1000
        })

        res.status(201).json({
            message: "user created",
            accessToken,
            user: {
                id: user._id,
                first_name: user.first_name,
                last_name: user.last_name,
                email: user.email
            }
        })
    } catch (err) {
        res.status(500).json({
            message: err.message
        })
    }
}

export const login = async (req, res) =>{
    try{
        const { email, password } = req.body
        const findUser = await User.findOne({ email })
        if (!findUser) {
            return res.status(401).json({
                message: "Invalid credentials"
            })
        }
        const isMatch = await bcrypt.compare(password, findUser.password)
        if(!isMatch){
          return res.status(401).json({
                message: "wrong email or password"
            })
        }

        const accessToken = jwt.sign({
            Userinfo:{
                id: findUser._id
            }
        }, process.env.ACCESS_TOKEN_SECRET,{expiresIn:"15m"});

        const refreshToken = jwt.sign({
            Userinfo:{
                id: findUser._id
            }
        }, process.env.REFRESH_TOKEN_SECRET,{expiresIn:"7d"} );

        res.cookie("jwt", refreshToken, {
            httpOnly: true,
            secure: true,
            sameSite: "None",
            maxAge: 7 * 24 * 60 * 60 * 1000
        })

        res.status(200).json({
            message: "user logged in",
            accessToken,
            user: {
                id: findUser._id,
                first_name: findUser.first_name,
                last_name: findUser.last_name,
                email: findUser.email
            }
        })
    } catch(err){
        res.status(500).json({
            message: err.message
        })   
    }
}

export const refresh = (req, res) => {
    const cookies = req.cookies
    if (!cookies?.jwt) {
        return res.status(401).json({
            message: "unauthorized"
        })
    }
    const refreshToken = cookies.jwt
    jwt.verify(
        refreshToken,
        process.env.REFRESH_TOKEN_SECRET,
        async (err, decoded) => {
            if (err) {
                return res.status(403).json({
                    message: "forbidden"
                })
            }
            const foundUser = await User.findById(decoded.Userinfo.id).exec()
            if (!foundUser) {
                return res.status(401).json({
                    message: "unauthorized"
                })
            }
            const accessToken = jwt.sign(
                {
                    Userinfo: {
                        id: foundUser._id
                    }
                },
                process.env.ACCESS_TOKEN_SECRET,
                { expiresIn: "15m" }
            )
            res.json({ accessToken })
        }
    )
}

export const logout = (req, res) => {
    const cookies = req.cookies
    if (!cookies?.jwt) {
        return res.sendStatus(204)
    }
    res.clearCookie("jwt", {
        httpOnly: true,
        sameSite: "None",
        secure: true
    })
    res.status(200).json({
        message: "logged out"
    })
}