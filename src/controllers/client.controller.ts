import { Request, Response } from 'express';

import { T } from '../libs/types/common';
import { LoginInput, Client } from '../libs/types/clients';
import ClientService from '../models/Clients.Service';
import { ClientInput } from '../libs/types/clients';
import Errors, { HttpCode } from '../libs/types/Errors';
const clientController: T = {};

const clientService = new ClientService();

clientController.getShop = async (req: Request, res: Response) => {
  try {
    console.log('getRestaurant');
    const result = await clientService.getShop();
    res.status(HttpCode.OK).json(result);
  } catch (err) {
    console.log('Error, getShop:', err);
    if (err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
  }
};

clientController.signUp = async (req: Request, res: Response) => {
  try {
    console.log('signup');
    console.log('body:', req.body);
    const input: ClientInput = req.body,
      result: Client = await clientService.signUp(input);
    //TODO: TOKENS
    res.json({ member: result });
  } catch (err) {
    console.log('Error, signup:', err);
    if (err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
    // res.status(500).json({ message: 'Server error', error: err });
  }
};

clientController.login = async (req: Request, res: Response) => {
  try {
    console.log('login');
    console.log('body:', req.body);
    const input: LoginInput = req.body,
      result = await clientService.login(input);
    res.json({ member: result });
  } catch (err) {
    console.log('Error, login:', err);

    if (err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
  }
};

export default clientController;
