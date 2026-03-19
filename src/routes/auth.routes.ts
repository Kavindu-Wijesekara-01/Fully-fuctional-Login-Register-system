import { Router } from 'express';
// login kiyana ekath import karaganna
import { register, googleAuth, login } from '../controllers/auth.controller.js';

const router = Router();

router.post('/register', register);
router.post('/google', googleAuth);
// Aluth Login endpoint eka
router.post('/login', login);

export default router;