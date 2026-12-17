import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';

import authRoutes from './routes/auth.routes';
import citasRoutes from './routes/citas.routes';
import medicosRoutes from './routes/medicos.routes';
import terapiasRoutes from './routes/terapias.routes';
import usuariosRoutes from './routes/usuarios.routes';
import estadisticasRoutes from './routes/estadisticas.routes';
import { errorMiddleware } from './middlewares/error.middleware';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
}));

const origenesPermitidos = (
  process.env.CORS_ORIGIN || 'http://localhost:5173,http://127.0.0.1:5173'
)
  .split(',')
  .map((origen) => origen.trim())
  .filter(Boolean);

app.use(cors({
  origin: origenesPermitidos,
  credentials: true,
}));

app.use(compression());

if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/api/salud', (_req, res) => {
  res.json({
    estado: 'ok',
    mensaje: 'Flova Backend API (MVC Local)',
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/citas', citasRoutes);
app.use('/api/medicos', medicosRoutes);
app.use('/api/terapias', terapiasRoutes);
app.use('/api/usuarios', usuariosRoutes);
app.use('/api/estadisticas', estadisticasRoutes);

app.use(errorMiddleware);

if (process.env.NODE_ENV !== 'test' && !process.env.VITEST) {
  app.listen(PORT, () => {
    console.log(`🏥 Flova Backend API (MVC Local) escuchando en http://localhost:${PORT}`);
    console.log(`💚 Salud: http://localhost:${PORT}/api/salud`);
  });
}

export default app;
