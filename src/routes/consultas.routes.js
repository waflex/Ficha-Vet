import { Router } from 'express';
import { authRequired } from '../middlewares/validateToken.js';
import { adminRequired } from '../middlewares/roleAuth.js';
import { validateSchema } from '../middlewares/validator.middleware.js';
import {
  borrarFicha,
  crearFicha,
  mainficha,
  mainfichaID,
  crearControl,
  getControl,
  getControlid,
  cancelarVariosControles,
  agendarControl,
  FinalizarFicha,
  FichaAtender,
  FichaCancelar,
  verFicha,
  actualizarFichaEst,
} from '../controllers/Consultas.controller.js';
import {
  crearFichaSchema,
  crearControlSchema,
  agendarControlSchema,
  finalizarFichaSchema,
  actualizarEstadoFichaSchema,
} from '../schemas/consultas.schema.js';

const router = Router();

router.get('/', mainficha);
router.get('/getFicha/:id', authRequired, mainfichaID);
router.post('/crearConsulta', validateSchema(crearFichaSchema), crearFicha);
router.post('/crearControl', validateSchema(crearControlSchema), crearControl);
router.delete('/Borrar:id', authRequired, adminRequired, borrarFicha);
router.get('/Ver/:id', authRequired, verFicha);
router.put('/Mod/:id', authRequired, validateSchema(actualizarEstadoFichaSchema), actualizarFichaEst);
router.get('/getControles/', getControl);
router.get('/getControlid/:id', authRequired, getControlid);
router.put('/cancelarControles/', authRequired, adminRequired, cancelarVariosControles);
router.post('/agendarControl/', authRequired, validateSchema(agendarControlSchema), agendarControl);
router.post('/FinalizarFicha/:id', authRequired, validateSchema(finalizarFichaSchema), FinalizarFicha);
router.post('/FichaAtender/:id', authRequired, FichaAtender);
router.post('/FichaCancelar/:id', authRequired, adminRequired, FichaCancelar);

export default router;