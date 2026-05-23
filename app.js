import express from "express";
import dotenv from "dotenv";
import connectDB from "./config/dbConn.js";
import cors from "cors";
import corsOptions from "./config/corsOptions.js";
import cookieParser from "cookie-parser";
import router from "./routes/root.js";
import path from "path";
import { fileURLToPath } from "url"
import authRouter from "./routes/authRoutes.js";
import userRoute from "./routes/usersRoute.js";

dotenv.config();

const app = express();
const port = 5000;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(cors(corsOptions));
app.use(cookieParser());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.use('/', router);
app.use('/auth',authRouter)
app.use('/users', userRoute)


const startServer = async () => {
    await connectDB();
    app.listen(port, () => {
        console.log(`running on ${port}`);
    });
};

startServer();