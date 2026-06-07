import { Router } from 'express';
import { auth } from '../auth/index.js';
import { toNodeHandler } from 'better-auth/node';

const router = Router();

router.all('/*', toNodeHandler(auth));

export const authRouter = router;
