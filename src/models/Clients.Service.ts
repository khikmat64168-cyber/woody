import { ClientStatus, ClientType } from '../libs/enums/client.enum';
import {
  Client,
  ClientInput,
  ClientUpdateInput,
  LoginInput,
} from '../libs/types/clients';
import Errors, { HttpCode, Message } from '../libs/types/Errors';
import ClientModel from '../schema/Client.Model';
import * as bcrypt from 'bcryptjs';

import { shapeIntoMongooseObjectId } from '../libs/types/config';

class ClientService {
  addUserPoint(client: Client, arg1: number) {
    throw new Error('Method not implemented.');
  }
  private readonly clientModel;

  constructor() {
    this.clientModel = ClientModel;
  }

  ////////// ======  SPA   ========////////////

  public async getShop(): Promise<Client> {
    const result = await this.clientModel
      .findOne({ clientType: ClientType.SHOP })
      .lean()
      .exec();
    if (!result) throw new Errors(HttpCode.NOT_FOUND, Message.NO_DATA_FOUND);

    return result;
  }

  public async login(input: LoginInput): Promise<Client> {
    //TODO: Consider Client status later
    const client = await this.clientModel
      .findOne(
        {
          clientNick: input.clientNick,
          clientStatus: { $ne: ClientStatus.DELETED },
        },
        { clientPassword: 1, clientNick: 1, clientStatus: 1 },
      )
      .exec();

    if (!client) throw new Errors(HttpCode.NOT_FOUND, Message.NO_MEMBER_NICK);
    else if (client.clientStatus === ClientStatus.BLOCKED) {
      throw new Errors(HttpCode.FORBIDDEN, Message.BLOCKED_USER);
    }

    console.log('client:', client);

    const isMatch = await bcrypt.compare(
      input.clientPassword,
      client.clientPassword,
    );
    console.log('isMatch:', isMatch);

    if (!isMatch)
      throw new Errors(HttpCode.UNAUTHORIZED, Message.WRONG_PASSWORD);

    return await this.clientModel.findById(client._id).lean().exec();
  }

  public async signUp(input: ClientInput): Promise<Client> {
    const salt = await bcrypt.genSalt();
    input.clientPassword = await bcrypt.hash(input.clientPassword, salt);
    try {
      const result = await this.clientModel.create(input);
      console.log('Passed here');

      result.clientPassword = '';
      return result.toJSON();
    } catch (err) {
      console.error('Error, model:signup', err);
      throw new Errors(HttpCode.BAD_REQUEST, Message.USED_NICK_PHONE);
    }
  }

  public async getClientDetail(client: Client): Promise<Client> {
    const clientId = shapeIntoMongooseObjectId(client._id);
    const result = await this.clientModel
      .findOne({ _id: clientId, clientStatus: ClientStatus.ACTIVE })
      .exec();
    if (!result) throw new Errors(HttpCode.NOT_FOUND, Message.NO_DATA_FOUND);
    return result;
  }

  public async updateClient(
    client: Client,
    input: ClientUpdateInput,
  ): Promise<Client> {
    const clientId = shapeIntoMongooseObjectId(client._id);
    const result = await this.clientModel
      .findOneAndUpdate({ _id: clientId }, input, { new: true })
      .exec();
    if (!result) throw new Errors(HttpCode.NOT_MODIFIED, Message.UPDATE_FAILED);
    return result;
  }

  public async getTopUsers(): Promise<Client[]> {
    const result = await this.clientModel
      .find({ clientStatus: ClientStatus.ACTIVE, clientPoints: { $gt: 1 } })
      .sort({ clientPoints: -1 })
      .limit(4)
      .exec();
    return result;
  }

  public async addClientPoint(client: Client, point: number): Promise<Client> {
    const clientId = shapeIntoMongooseObjectId(client._id);

    return await this.clientModel
      .findOneAndUpdate(
        {
          _id: clientId,
          clientType: ClientType.CLIENT,
          clientStatus: ClientStatus.ACTIVE,
        },
        { $inc: { clientPoints: point } },
        { new: true },
      )
      .exec();
  }

  ////////// ======  SSR  ========////////////

  public async processSignup(input: ClientInput): Promise<Client> {
    const exist = await this.clientModel
      .findOne({ clientType: ClientType.SHOP })
      .exec();

    console.log('exist:', exist);
    if (exist) throw new Errors(HttpCode.BAD_REQUEST, Message.CREATE_FAILED);

    console.log(' before:', input.clientPassword);
    const salt = await bcrypt.genSalt();
    input.clientPassword = await bcrypt.hash(input.clientPassword, salt);
    console.log(' after:', input.clientPassword);

    try {
      const result = await this.clientModel.create(input);
      console.log('Passed here');

      result.clientPassword = '';
      return result;
    } catch (err) {
      console.error('DATABASE ERROR:', err);
      throw new Errors(HttpCode.BAD_REQUEST, Message.CREATE_FAILED);
    }
  }

  public async processLogin(input: LoginInput): Promise<Client> {
    const client = await this.clientModel
      .findOne(
        { clientNick: input.clientNick },
        { clientPassword: 1, clientNick: 1 },
      )
      .exec();
    if (!client) throw new Errors(HttpCode.NOT_FOUND, Message.NO_MEMBER_NICK);

    const isMatch = await bcrypt.compare(
      input.clientPassword,
      client.clientPassword,
    );
    console.log('isMatch:', isMatch);

    if (!isMatch)
      throw new Errors(HttpCode.UNAUTHORIZED, Message.WRONG_PASSWORD);

    return await this.clientModel.findById(client._id).exec();
  }

  public async getUsers(): Promise<Client[]> {
    const result = await this.clientModel
      .find({ clientType: ClientType.CLIENT })
      .exec();

    if (!result) throw new Errors(HttpCode.NOT_FOUND, Message.NO_DATA_FOUND);
    return result;
  }

  public async updateChosenUser(input: ClientUpdateInput): Promise<Client> {
    input._id = shapeIntoMongooseObjectId(input._id);
    const result = await this.clientModel
      .findByIdAndUpdate({ _id: input._id }, input, { new: true })
      .exec();

    if (!result) throw new Errors(HttpCode.BAD_REQUEST, Message.UPDATE_FAILED);
    return result;
  }
}

export default ClientService;
