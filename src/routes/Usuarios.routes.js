import { Router } from 'express';
import {
  UpdateUsuario,
  cambiarContrasena,
  getUsuario,
  getUsuarios,
} from '../controllers/Usuarios.controller.js';
import { authRequired } from '../middlewares/validateToken.js';
import { adminRequired } from '../middlewares/roleAuth.js';
import { validateSchema } from '../middlewares/validator.middleware.js';
import { actualizarUsuarioSchema, cambiarContrasenaSchema } from '../schemas/usuarios.schema.js';

const router = Router();
router.get('/', authRequired, adminRequired, getUsuarios);
router.get('/obtenerUsuario/:id', authRequired, adminRequired, getUsuario);
router.put('/actualizarUsuario/:id', authRequired, adminRequired, validateSchema(actualizarUsuarioSchema), UpdateUsuario);
router.put('/restablecerContrasena/:id', authRequired, adminRequired, validateSchema(cambiarContrasenaSchema), cambiarContrasena);

export default router;