import express, { Request, Response } from 'express';

import clientController from './controllers/client.controller';
import shopController from './controllers/shop.controller';

const routerAdmin = express.Router();

router.get('/', shopController.goHome);

router.get('/login', shopController.getLogin);

router.get('/signup', shopController.getSignup);

export default routerAdmin;
