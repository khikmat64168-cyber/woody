import { NextFunction, Request, Response } from 'express';
import { T } from '../libs/types/common';
import {
  Client,
  ClientInput,
  ClientUpdateInput,
  ExtendedRequest,
  LoginInput,
} from '../libs/types/clients';
import ClientService from '../models/Clients.Service';
import Errors, { HttpCode, Message } from '../libs/types/Errors';
import AuthService from '../models/Auth.service';
import { AUTH_TIMER } from '../libs/types/config';

const clientService = new ClientService();
const authService = new AuthService();

const clientController: T = {};

clientController.getRestaurant = async (req: Request, res: Response) => {
  try {
    console.log('getRestaurant');
    const result = await clientService.getShop();
    res.status(HttpCode.OK).json(result);
  } catch (err) {
    console.log('Error, getRestaurant:', err);
    if (err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
  }
};

clientController.signup = async (req: Request, res: Response) => {
  try {
    console.log('signup');
    console.log('body:', req.body);
    const input: ClientInput = req.body,
      result: Client = await clientService.signUp(input),
      token = await authService.createToken(result);

    res.cookie('accessToken', token, {
      maxAge: AUTH_TIMER * 3600 * 1000,
      httpOnly: false,
    });

    res.status(HttpCode.OK).json({ client: result, accessToken: token });
  } catch (err) {
    console.log('Error, signup:', err);
    if (err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
  }
};

clientController.login = async (req: Request, res: Response) => {
  try {
    console.log('login');
    console.log('body:', req.body);
    const input: LoginInput = req.body,
      result = await clientService.login(input),
      token = await authService.createToken(result);

    res.cookie('accessToken', token, {
      maxAge: AUTH_TIMER * 3600 * 1000,
      httpOnly: false,
    });

    res.status(HttpCode.CREATED).json({ client: result, accessToken: token });
  } catch (err) {
    console.log('Error, login:', err);

    if (err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
  }
};

clientController.logout = (req: ExtendedRequest, res: Response) => {
  try {
    console.log('logout');
    res.cookie('accessToken', null, { maxAge: 0, httpOnly: true });
    res.status(HttpCode.OK).json({ logout: true });
  } catch (err) {
    console.log('Error, logout:', err);
    if (err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
  }
};

clientController.getClientDetail = async (
  req: ExtendedRequest,
  res: Response,
) => {
  try {
    console.log('getClientDetail');
    const result = await clientService.getClientDetail(req.client);

    res.status(HttpCode.OK).json({ data: result });
  } catch (err) {
    console.log('Error, getClientDetail:', err);
    if (err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
  }
};

clientController.updateClient = async (req: ExtendedRequest, res: Response) => {
  try {
    console.log('updateClient');
    const input: ClientUpdateInput = req.body;
    if (req.file) input.clientImage = req.file.path.replace(/\\/, '/');
    const result = await clientService.updateClient(req.client, input);
    res.status(HttpCode.OK).json(result);
  } catch (err) {
    console.log('Error, updateClient:', err);
    if (err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
  }
};

clientController.getTopUsers = async (req: Request, res: Response) => {
  try {
    console.log('getTopUsers');
    const result = await clientService.getTopUsers();

    res.status(HttpCode.OK).json(result);
  } catch (err) {
    console.log('Error, getTopUsers:', err);
    if (err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
  }
};

clientController.verifyAuth = async (
  req: ExtendedRequest,
  res: Response,
  next: NextFunction,
) => {
  try {
    const token = req.cookies['accessToken'];
    if (token) req.client = await authService.checkAuth(token);

    if (!req.client)
      throw new Errors(HttpCode.UNAUTHORIZED, Message.NOT_AUTHENTICATED);

    next();
  } catch (err) {
    console.log('Error, verifyAuth:', err);
    if (err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
  }
};

clientController.retrieveAuth = async (
  req: ExtendedRequest,
  res: Response,
  next: NextFunction,
) => {
  try {
    const token = req.cookies['accessToken'];
    if (token) req.client = await authService.checkAuth(token);
    next();
  } catch (err) {
    console.log('Error, retrieveAuth:', err);
    next();
  }
};

export default clientController;
