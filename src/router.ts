import express, { Request, Response } from 'express';

import clientController from './controllers/client.controller';

const router = express.Router();

router.get('/', clientController.goHome);

router.get('/login', clientController.getLogin);

router.get('/signup', clientController.getSignup);

export default router;
