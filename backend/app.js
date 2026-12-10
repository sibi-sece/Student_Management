import express from 'express';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import errorHandler from './middleware/errorHandler.js';
import studentRouter from './route/studentRouter.js';
import cors from 'cors';
import ai from './config/gemini.js';
import aiRouter from './route/aiRouter.js';
const app = express();
const allowedOrigins = new Set([
    process.env.CLIENT_URL,
    "http://localhost:5173",
    "http://localhost:5174",
].filter(Boolean));

export const corsOptions = {
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.has(origin)) {
            callback(null, true);
        } else {
            callback(new Error("Origin not allowed by CORS"));
        }
    },
    credentials: true
};

app.use(cors(corsOptions));

app.use(express.json()) 
app.use(cookieParser())
app.use(helmet())
app.use("/api/students", studentRouter)
app.use("/api/ai", aiRouter)


app.get('/api/student',(req,res)=>{
    res.json({message:"Student API"})
});
app.get("/health",(req,res) => {
    res.status(200).json({
        success: true,
        message: "Backend is running"
    })
})


app.get('/api/test',(req,res)=>{
    res.status(200).json({
        success: true,
        message: "Test endpoint is working"
    });
})
app.use(errorHandler)
export default app;