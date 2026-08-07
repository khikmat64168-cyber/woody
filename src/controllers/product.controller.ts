import { T } from '../libs/types/common';
import { OrderStatus } from '../libs/enums/order.enum';
import Errors, { HttpCode } from '../libs/types/Errors';
import { ExtendedRequest } from '../libs/types/clients';
import { Response } from 'express';
import OrderService from '../models/Order.service';
import { OrderInquiry, OrderUpdateInput } from '../libs/types/order';

const orderService = new OrderService();

const orderController: T = {};

orderController.updateOrder = async (req: ExtendedRequest, res: Response) => {
  try {
    console.log('updateOrder');

    const input: OrderUpdateInput = req.body;
    console.log('input:', input);
    const result = await orderService.updateOrder(req.client, input);

    res.status(HttpCode.CREATED).json(result);
  } catch (err) {
    console.log('Error , updateorder', err);
    if (err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
  }
};

orderController.createOrder = async (req: ExtendedRequest, res: Response) => {
  try {
    console.log('createOrder');
    const result = await orderService.createOrder(req.client, req.body);

    res.status(HttpCode.CREATED).json(result);
  } catch (err) {
    console.log('Error , createOrder', err);
    if (err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
  }
};

orderController.getMyOrders = async (req: ExtendedRequest, res: Response) => {
  try {
    console.log('getMyOrders');
    const { page, limit, orderStatus } = req.query;
    const inquiry: OrderInquiry = {
      page: Number(page),
      limit: Number(limit),
      orderStatus: orderStatus as OrderStatus,
    };
    console.log('inquiry:', inquiry);

    const result = await orderService.getMyOrders(req.client, inquiry);
    res.status(HttpCode.CREATED).json({ data: result });
  } catch (err) {
    console.log('Error , getMyOrders', err);
    if (err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
  }
};

export default orderController;
