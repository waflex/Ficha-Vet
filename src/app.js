import express from 'express';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import authRoutes from './routes/auth.routes.js';
import Consultas from './routes/consultas.routes.js';
import Usuarios from './routes/Usuarios.routes.js';
import Mascotas from './routes/mascotas.routes.js';
import SetupRoutes from './routes/setup.routes.js';
import cors from 'cors';

const app = express();

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { message: 'Demasiadas solicitudes, intenta de nuevo más tarde' },
});

app.use(helmet());
app.use('/api/', limiter);
const CORS_ORIGINS = process.env.CORS_ORIGINS
  ? process.env.CORS_ORIGINS.split(',')
  : ['http://localhost:5173'];

app.use(
  cors({
    origin: CORS_ORIGINS,
    credentials: true,
  })
);
app.use(morgan('dev'));
app.use(express.json());
app.use(cookieParser());
app.use('/api', authRoutes);
app.use('/api/Consultas', Consultas);
app.use('/api/Usuarios', Usuarios);
app.use('/api/Mascotas', Mascotas);
app.use('/api/setup', SetupRoutes);

export default app;