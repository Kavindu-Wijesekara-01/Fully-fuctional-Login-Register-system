import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import { connectDB } from './config/db.js';
import authRoutes from './routes/auth.routes.js';

// .env variables load karaganna
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// ==========================================
// Middlewares (Security & Parsing)
// ==========================================

// 1. Helmet: HTTP headers secure karanawa
app.use(helmet());

// 2. CORS: Frontend ekata (React/Next) backend ekath ekka katha karanna denawa
app.use(cors({
    origin: 'http://localhost:5173', // Meka 3000 thibboth 5173 karanna
    credentials: true,
}));

// 3. JSON body parser: Enna data JSON widihata kiyawanna
app.use(express.json());

// 4. Cookie Parser: Browser eken ewana cookies read karanna
app.use(cookieParser());


// ==========================================
// Routes Configuration
// ==========================================
// Authentication walata ena okkoma requests authRoutes ekata yawanawa
app.use('/api/auth', authRoutes);


// ==========================================
// Server Start & DB Connection
// ==========================================
const startServer = async () => {
    // Mulinma Database ekata connect wela innawa
    await connectDB();
    
    // Eeta passe server eka on karanawa
    app.listen(PORT, () => {
        console.log(`🚀 Server eka run wenawa: http://localhost:${PORT}`);
    });
};

startServer();