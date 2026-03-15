import express from 'express'
import cors from 'cors'
import 'dotenv/config'
import connectDB from './config/db.js';
import { ClerkWebhooks } from './controller/webhooks.js';
import companyRoutes from './routes/companyRoutes.js'
import connectCloudinary from './config/cloudinary.js';
import jobRoutes from './routes/jobRoutes.js'
import userRoutes from './routes/userRoutes.js';
import {clerkMiddleware} from '@clerk/express';

const app=express();
await connectDB();
await connectCloudinary()

// CORS Configuration
app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true
}));

// Simple request logger to help debug routes
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} => ${req.method} ${req.originalUrl}`);
    next();
});
// Webhook route MUST be before express.json() to receive raw body
app.post('/webhooks',express.raw({type: 'application/json'}),ClerkWebhooks);

app.use(express.json());
app.use(clerkMiddleware());

app.use('/api/company',companyRoutes);
app.use('/api/jobs',jobRoutes);
app.use('/api/user',userRoutes);

app.get('/',(req,res)=>{
    res.send("API work");
})

const PORT= process.env.PORT || 5000
app.listen(PORT,()=>{
    console.log(`Server is running on port ${PORT}`);
})