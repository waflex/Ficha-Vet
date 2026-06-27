import { Router } from 'express';
import { checkSetupStatus, initFirstUser } from '../controllers/setup.controller.js';
import { validateSchema } from '../middlewares/validator.middleware.js';
import { initFirstUserSchema } from '../schemas/setup.schema.js';

const router = Router();

router.get('/status', checkSetupStatus);
router.post('/init', validateSchema(initFirstUserSchema), initFirstUser);

export default router;