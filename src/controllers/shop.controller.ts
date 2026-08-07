import { T } from '../libs/types/common';
import { Request, Response } from 'express';
import ClientService from '../models/Clients.Service';
import { ClientInput, LoginInput } from '../libs/types/clients';
import { ClientType } from '../libs/enums/client.enum';

const shopController: T = {};

shopController.goHome = (req: Request, res: Response) => {
  try {
    res.render('home');
    //response turlari : send , json , render , redirect ,  end
  } catch (err) {
    console.log('Error. goHome:', err);
  }
};

shopController.getLogin = (req: Request, res: Response) => {
  try {
    console.log('getLogin');
    res.render('login');
  } catch (err) {
    console.log('Error. getLogin:', err);
  }
};

shopController.getSignup = (req: Request, res: Response) => {
  try {
    console.log('getSignup');
    res.render('signup');
  } catch (err) {
    console.log('Error. getSignup:', err);
  }
};

shopController.processLogin = async (req: Request, res: Response) => {
  try {
    console.log('processLogin');
    console.log('body:', req.body);
    const input: LoginInput = req.body;

    const clientService = new ClientService();
    const result = await clientService.processLogin(input);
    res.send(result);
  } catch (err) {
    console.log('Error. processLogin:', err);
    res.send(err);
  }
};

shopController.processSignup = async (req: Request, res: Response) => {
  try {
    console.log('processSignup');
    console.log('body:', req.body);
    const newClient: ClientInput = req.body;
    newClient.clientType = ClientType.SHOP;

    const clientService = new ClientService();
    const result = await clientService.processSignup(newClient);

    res.send(result);
  } catch (err) {
    console.log('Error. processSignup:', err);
    res.send(err);
    // res.status(500).json({ message: 'Server error', error: err });
  }
};

export default shopController;
