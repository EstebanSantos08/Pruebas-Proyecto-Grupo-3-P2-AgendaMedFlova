import { Router } from 'express';
import {
  listarMedicos,
  obtenerMedicoPorId,
  listarMedicosPorEspecialidad,
} from '../controllers/medicos.controller';

const router = Router();

router.get('/', listarMedicos);
router.get('/especialidad/:especialidad', listarMedicosPorEspecialidad);
router.get('/:id', obtenerMedicoPorId);

export default router;
