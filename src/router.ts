import express, { Request, Response } from 'express';

import clientController from './controllers/client.controller';

const router = express.Router();

router.get('/', clientController.goHome);

router.get('/login', clientController.Login);

router.get('/signup', clientController.Signup);

export default router;
