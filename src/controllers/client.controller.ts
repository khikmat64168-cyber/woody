import { T } from '../libs/types/common';
import { Request, Response } from 'express';

const clientController: T = {};

clientController.goHome = (req: Request, res: Response) => {
  try {
    res.send('HomePage');
  } catch (err) {
    console.log('Error, goHome:', err);
  }
};

clientController.getLogin = (req: Request, res: Response) => {
  try {
    res.send('HomePage');
  } catch (err) {
    console.log('Error, getLogin:', err);
  }
};

clientController.getSignup = (req: Request, res: Response) => {
  try {
    res.send('HomePage');
  } catch (err) {
    console.log('Error, getSignup:', err);
  }
};

export default clientController;
