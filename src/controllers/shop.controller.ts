import { T } from '../libs/types/common';
import { Request, Response } from 'express';
import ClientService from '../models/Clients.Service';

const shopController: T = {};

shopController.goHome = (req: Request, res: Response) => {
  try {
    res.send('HomePage');
  } catch (err) {
    console.log('Error, goHome:', err);
  }
};

shopController.getLogin = (req: Request, res: Response) => {
  try {
    res.send('HomePage');
  } catch (err) {
    console.log('Error, getLogin:', err);
  }
};

shopController.getSignup = (req: Request, res: Response) => {
  try {
    res.send('HomePage');
  } catch (err) {
    console.log('Error, getSignup:', err);
  }
};

export default shopController;
