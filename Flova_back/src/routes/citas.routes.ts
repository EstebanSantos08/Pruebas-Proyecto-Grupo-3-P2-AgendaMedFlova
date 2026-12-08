import { Router } from 'express';
import {
  listarCitas,
  obtenerCitaPorId,
  crearCita,
  actualizarCita,
  cancelarCita,
  obtenerHorariosDisponibles,
} from '../controllers/citas.controller';
import { authMiddleware } from '../middlewares/auth.middleware';
import { requerirRoles } from '../middlewares/rol.middleware';

const router = Router();

router.use(authMiddleware);

router.get('/horarios-disponibles', obtenerHorariosDisponibles);
router.get('/', listarCitas);
router.get('/:id', obtenerCitaPorId);
router.post('/', requerirRoles(['paciente']), crearCita);
router.put('/:id', requerirRoles(['medico', 'admin']), actualizarCita);
router.delete('/:id', cancelarCita);

export default router;
