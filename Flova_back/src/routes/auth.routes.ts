import { Router } from 'express';
import { registrar, iniciarSesion, obtenerPerfil, cerrarSesion } from '../controllers/auth.controller';
import { authMiddleware } from '../middlewares/auth.middleware';

const router = Router();

router.post('/registro', registrar);
router.post('/login', iniciarSesion);
router.get('/perfil', authMiddleware, obtenerPerfil);
router.post('/logout', authMiddleware, cerrarSesion);

export default router;
