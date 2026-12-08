import { Router } from 'express';
import {
  listarTerapias,
  obtenerTerapiaPorId,
  crearTerapia,
  actualizarTerapia,
  eliminarTerapia,
} from '../controllers/terapias.controller';
import { authMiddleware } from '../middlewares/auth.middleware';
import { requerirRoles } from '../middlewares/rol.middleware';

const router = Router();

router.get('/', listarTerapias);
router.get('/:id', obtenerTerapiaPorId);
router.post('/', authMiddleware, requerirRoles(['admin']), crearTerapia);
router.put('/:id', authMiddleware, requerirRoles(['admin']), actualizarTerapia);
router.delete('/:id', authMiddleware, requerirRoles(['admin']), eliminarTerapia);

export default router;
