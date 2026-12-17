import { Router } from 'express';
import {
  listarUsuarios,
  obtenerUsuarioPorId,
  crearUsuario,
  actualizarUsuario,
  eliminarUsuario,
} from '../controllers/usuarios.controller';
import { authMiddleware } from '../middlewares/auth.middleware';
import { requerirRoles } from '../middlewares/rol.middleware';

const router = Router();

router.use(authMiddleware);

router.get('/', requerirRoles(['admin']), listarUsuarios);
router.post('/', requerirRoles(['admin']), crearUsuario);
router.get('/:id', obtenerUsuarioPorId);
router.put('/:id', actualizarUsuario);
router.delete('/:id', requerirRoles(['admin']), eliminarUsuario);

export default router;
