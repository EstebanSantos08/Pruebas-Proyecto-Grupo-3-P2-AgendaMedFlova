import { Router } from 'express';
import {
  obtenerEstadisticasAdmin,
  obtenerEstadisticasFinancieras,
} from '../controllers/estadisticas.controller';
import { authMiddleware } from '../middlewares/auth.middleware';
import { requerirRoles } from '../middlewares/rol.middleware';

const router = Router();

router.use(authMiddleware);
router.use(requerirRoles(['admin']));

router.get('/admin', obtenerEstadisticasAdmin);
router.get('/finanzas', obtenerEstadisticasFinancieras);

export default router;
