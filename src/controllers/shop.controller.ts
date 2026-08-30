import { NextFunction, Request, Response } from 'express';
import { T } from '../libs/types/common';
import ClientService from '../models/Clients.Service';
import { AdminRequest, ClientInput, LoginInput } from '../libs/types/clients';
import { ClientType } from '../libs/enums/client.enum';
import Errors, { HttpCode, Message } from '../libs/types/Errors';

const clientService = new ClientService();
const shopController: T = {};

shopController.goHome = (req: Request, res: Response) => {
  try {
    res.render('home');
  } catch (err) {
    console.log('Error. goHome:', err);
    res.redirect('/admin');
  }
};

shopController.getSignup = (req: Request, res: Response) => {
  try {
    console.log('getSignup');
    res.render('signup');
  } catch (err) {
    console.log('Error. getSignup:', err);
    res.redirect('/admin');
  }
};

shopController.getLogin = (req: Request, res: Response) => {
  try {
    console.log('getLogin');
    res.render('login');
  } catch (err) {
    console.log('Error. getLogin:', err);
    res.redirect('/admin');
  }
};

shopController.processSignup = async (req: Request, res: Response) => {
  try {
    console.log('processSignup');
    console.log('req.body:', req.body);
    const files = req.files as Express.Multer.File[];
    const file = files?.[0];
    if (!file)
      throw new Errors(HttpCode.BAD_REQUEST, Message.SOMETHING_WENT_WRONG);

    console.log('body:', req.body);
    const newClient: ClientInput = req.body;
    newClient.clientImage = file?.path.replace(/\\/g, '/');
    newClient.clientType = ClientType.SHOP;

    const result = await clientService.processSignup(newClient);

    req.session.client = result;

    req.session.save(function () {
      res.redirect('/admin/product/all');
    });
  } catch (err) {
    console.log('Error. processSignup:', err);
    const message =
      err instanceof Error ? err.message : Message.SOMETHING_WENT_WRONG;
    res.send(
      `<script> alert ("${message}"); window.location.replace('/admin/signup') </script>`,
    );
  }
};

shopController.logout = async (req: AdminRequest, res: Response) => {
  try {
    console.log('logout');
    req.session.destroy(() => {
      res.redirect('/admin');
    });
  } catch (err) {
    console.log('Error. logout:', err);
    res.redirect('/admin');
  }
};

shopController.getUsers = async (req: Request, res: Response) => {
  try {
    console.log('getUsers');
    const result = await clientService.getUsers();
    console.log('result:', result);

    res.render('users', { users: result });
  } catch (err) {
    console.log('Error. getUsers:', err);
    res.redirect('/admin/login');
  }
};

shopController.updateChosenUser = async (req: AdminRequest, res: Response) => {
  try {
    console.log('updateChosenUser=> i am here');

    const result = await clientService.updateChosenUser(req.body);
    console.log('updateChosenUser:', result);

    res.status(HttpCode.OK).json({ data: result });
  } catch (err) {
    console.log('Error. updateChosenUser:', err);
    if (err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
  }
};

shopController.processLogin = async (req: AdminRequest, res: Response) => {
  try {
    console.log('processLogin');
    console.log('body:', req.body);
    const input: LoginInput = req.body;

    const result = await clientService.processLogin(input);

    req.session.client = result;

    req.session.save(function () {
      // res.status(200).json({ state: 'success', data: result });
      res.redirect('/admin/product/all');
    });
  } catch (err) {
    console.log('Error. processLogin:', err);
    const message =
      err instanceof Error ? err.message : Message.SOMETHING_WENT_WRONG;
    res.send(
      `<script> alert ("${message}"); window.location.replace('/admin/login') </script>`,
    );
  }
};

shopController.checkAuthSession = async (req: AdminRequest, res: Response) => {
  try {
    console.log('checkAuthSession');
    if (req.session?.client)
      res.send(`<script> alert ("${req.session.client.clientNick}")</script>`);
    else res.send(`<script> alert ("${Message.NOT_AUTHENTICATED}")</script>`);
  } catch (err) {
    console.log('Error. checkAuthSession:', err);
    res.send(err);
  }
};

shopController.verifyShop = (
  req: AdminRequest,
  res: Response,
  next: NextFunction,
) => {
  if (req.session?.client?.clientType === ClientType.SHOP) {
    req.client = req.session.client;
    next();
  } else {
    const message = Message.NOT_AUTHENTICATED;
    res.send(
      `<script> alert ("${message}");window.location.replace('/admin/login');</script>`,
    );
  }
};

export default shopController;
