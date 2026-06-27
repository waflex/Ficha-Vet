import dotenv from 'dotenv';
dotenv.config();

export const TOKEN_SECRET = process.env.JWT_SECRET || 'cambiar_este_secret_en_produccion';
export const MONGODB_PASSWORD = process.env.MONGODB_PASSWORD || '';
export const MONGODB_URI = process.env.MONGODB_URI || `mongodb+srv://Admin:${MONGODB_PASSWORD}@cluster0.uzikeqa.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;