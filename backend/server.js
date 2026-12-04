import "dotenv/config";
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';
import procedureRoutes from './routes/procedureRoutes.js';
import userRoutes from './routes/userRoutes.js';
import contactRoutes from './routes/contactRoutes.js';
import { connectDB } from './config/database.js';
import User from './models/User.js';
import Fdb from './models/Fdb.js';
import ProjetProcedure from './models/ProjetProcedure.js';
import Version from './models/Version.js';
import Procedure from './models/Procedure.js';
import NotificationLog from './models/NotificationLog.js';
import ContactMessage from './models/ContactMessage.js';
import ProjetVersion from './models/ProjetVersion.js';
import setupAssociations from './models/associations.js';
import { verifyEmailTransport } from './services/emailService.js';

dotenv.config({ path: fileURLToPath(new URL('./.env', import.meta.url)) });

setupAssociations();

const app = express();

const allowedOrigins = [
    "http://localhost:5173",
    process.env.FRONTEND_URL
].filter(Boolean);

app.use(cors({
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
            return callback(null, true);
        }

        callback(new Error("Not allowed by CORS"));
    },
    credentials: true
}));
app.use(express.json());

app.use('/api/procedures', procedureRoutes);
app.use('/api/users', userRoutes);
app.use('/api/contact', contactRoutes);

app.get('/api/health', (req, res) => {
    res.status(200).json({ status: 'success', message: 'API is running smoothly!' });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    console.log("SMTP configured:", !!process.env.SMTP_USER, !!process.env.SMTP_PASS);
    try {
        await verifyEmailTransport();
        console.log("SMTP verification succeeded");
    } catch (error) {
        console.error("SMTP verification failed:", error?.message || error);
    }

    await connectDB();
    
    console.log('✅ Database connected & Models synchronized');
    app.listen(PORT, () => {
        console.log(`✅ Serveur démarré sur le port ${PORT}`);
    });
};

startServer();