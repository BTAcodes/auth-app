import mongoose from "mongoose";

const connectDB = async () => {
    try{
        await mongoose.connect(process.env.DATABASE_URI)
        console.log("mongo connected")
    } catch(err){
        console.log(err)
        process.exit(1)
    }
}

export default connectDB;