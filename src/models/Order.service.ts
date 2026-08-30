import OrderItemModel from '../schema/OrderItem.model';
import OrderModel from '../schema/Order.model';
import { Client } from '../libs/types/clients';
import {
  Order,
  OrderInquiry,
  OrderItemInput,
  OrderUpdateInput,
} from '../libs/types/order';
import { shapeIntoMongooseObjectId } from '../libs/types/config';
import Errors, { HttpCode, Message } from '../libs/types/Errors';
import { ObjectId } from 'mongoose';
import { OrderStatus } from '../libs/enums/order.enum';
import ClientService from './Clients.Service';

class OrderService {
  private readonly orderModel;
  private readonly orderItemModel;
  private readonly clientService;

  constructor() {
    this.orderModel = OrderModel;
    this.orderItemModel = OrderItemModel;
    this.clientService = new ClientService();
  }

  public async createOrder(
    client: Client,
    input: OrderItemInput[],
  ): Promise<Order> {
    const clientId = shapeIntoMongooseObjectId(client._id);
    console.log('createOrder input:', input);
    const amount = input.reduce((accumulator: number, item: OrderItemInput) => {
      return accumulator + item.itemPrice * item.itemQuantity;
    }, 0);
    const delivery = amount < 100 ? 5 : 0;
    // console.log('values:', amount, delivery);
    try {
      const newOrder: Order = await this.orderModel.create({
        orderTotal: amount + delivery,
        orderDelivery: delivery,
        clientId: clientId,
      });

      const orderId = newOrder._id;

      console.log('orderId:', newOrder._id);
      ///.  TODO : create order tems

      await this.recordOrderItem(orderId, input);
      return newOrder;
    } catch (err) {
      console.log('Error, model: createOrder:', err);
      throw new Errors(HttpCode.BAD_REQUEST, Message.CREATE_FAILED);
    }
  }

  private async recordOrderItem(
    orderId: ObjectId,
    _input: OrderItemInput[],
  ): Promise<void> {
    const promisedList = _input.map(async (item: OrderItemInput) => {
      item.orderId = orderId;
      item.productId = shapeIntoMongooseObjectId(item.productId);
      await this.orderItemModel.create(item);
      return 'INSERTED';
    });

    console.log('promisedList', promisedList);
    const orderItemState = await Promise.all(promisedList);

    console.log('orderItemsState:', orderItemState);
  }

  public async getMyOrders(
    client: Client,
    inquiry: OrderInquiry,
  ): Promise<Order[]> {
    const clientId = shapeIntoMongooseObjectId(client._id);
    const matches = { clientId: clientId, orderStatus: inquiry.orderStatus };

    const result = await this.orderModel
      .aggregate([
        { $match: matches },
        { $sort: { updatedAt: -1 } },
        { $skip: (inquiry.page - 1) * inquiry.limit },
        { $limit: inquiry.limit },
        {
          $lookup: {
            from: 'orderItems',
            localField: '_id', //order dagi _id va orderItems ichidagi orderId birhil bo'ladigan holatni topib berib malumotni orderItems nomi ostida saqlab bersin
            foreignField: 'orderId',
            as: 'orderItems',
          },
        },
        {
          $lookup: {
            from: 'products',
            localField: 'orderItems.productId',
            foreignField: '_id',
            as: 'productData', //product id orqali usha mahsulotni boshqa collectiondan. topa olyapmiz
          },
        },
      ])
      .exec();
    if (!result) throw new Errors(HttpCode.NOT_FOUND, Message.NO_DATA_FOUND);
    return result;
  }

  public async updateOrder(
    client: Client,
    input: OrderUpdateInput,
  ): Promise<Order> {
    const clientId = shapeIntoMongooseObjectId(client._id),
      orderId = shapeIntoMongooseObjectId(input.orderId),
      orderStatus = input.orderStatus;

    const result = await this.orderModel
      .findOneAndUpdate(
        {
          clientId: clientId,
          _id: orderId,
        },
        { orderStatus: orderStatus },
        { new: true },
      )
      .exec();

    if (!result) throw new Errors(HttpCode.NOT_MODIFIED, Message.UPDATE_FAILED);

    //orderStatus PAUSE => PROCESS give 1 point

    if (orderStatus === OrderStatus.PROCESS) {
      await this.clientService.addClientPoint(client, +1);
    }

    return result;
  }
}

export default OrderService;
