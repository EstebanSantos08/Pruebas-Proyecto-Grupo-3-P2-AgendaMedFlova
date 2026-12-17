import { Router } from 'express';
import {
  listarMedicos,
  obtenerMedicoPorId,
  listarMedicosPorEspecialidad,
  crearMedico,
  actualizarMedico,
  eliminarMedico,
  listarHorariosMedico,
  crearHorarioMedico,
  actualizarHorarioMedico,
  eliminarHorarioMedico,
} from '../controllers/medicos.controller';
import { authMiddleware } from '../middlewares/auth.middleware';
import { requerirRoles } from '../middlewares/rol.middleware';

const router = Router();

router.get('/', listarMedicos);
router.get('/especialidad/:especialidad', listarMedicosPorEspecialidad);
router.get('/:id/horarios', listarHorariosMedico);
router.get('/:id', obtenerMedicoPorId);

router.post('/', authMiddleware, requerirRoles(['admin']), crearMedico);
router.put('/:id', authMiddleware, requerirRoles(['admin']), actualizarMedico);
router.delete('/:id', authMiddleware, requerirRoles(['admin']), eliminarMedico);

router.post('/:id/horarios', authMiddleware, requerirRoles(['admin']), crearHorarioMedico);
router.put('/:id/horarios/:horarioId', authMiddleware, requerirRoles(['admin']), actualizarHorarioMedico);
router.delete('/:id/horarios/:horarioId', authMiddleware, requerirRoles(['admin']), eliminarHorarioMedico);

export default router;
