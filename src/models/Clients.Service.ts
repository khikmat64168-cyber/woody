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
    // #define — #call: restaurant.controller.ts login metodida chaqiriladi
    //TODO: Consider Member status later
    const member = await this.clientModel
      .findOne(
        // #call — Member.model.ts (MongoDB) ga so'rov yuboradi
        {
          memberNick: input.clientNick,
          memberStatus: { $ne: ClientStatus.DELETED },
        },
        { clientPassword: 1, memberNick: 1, memberStatus: 1 }, // memberStatus ham qaytarilishi shart (blok tekshiruvi uchun)
      )
      .exec();

    if (!member)
      throw new Errors(HttpCode.NOT_FOUND, Message.NO_MEMBER_NICK); // #call — Errors.ts dan
    else if (member.memberStatus === ClientStatus.BLOCKED) {
      throw new Errors(HttpCode.FORBIDDEN, Message.BLOCKED_USER);
    }

    console.log('member:', member);

    const isMatch = await bcrypt.compare(
      // #call — bcryptjs kutubxonasidan
      input.clientPassword,
      member.clientPassword,
    );
    console.log('isMatch:', isMatch);

    if (!isMatch)
      throw new Errors(HttpCode.UNAUTHORIZED, Message.WRONG_PASSWORD); // #call — Errors.ts dan

    return await this.clientModel.findById(member._id).lean().exec(); // #call — Member.model.ts (MongoDB)
  }

  public async signUp(input: ClientInput): Promise<Client> {
    // #define — #call: restaurant.controller.ts signup metodida chaqiriladi
    const salt = await bcrypt.genSalt();
    input.clientPassword = await bcrypt.hash(input.clientPassword, salt);
    try {
      const result = await this.clientModel.create(input);
      console.log('Passed here');

      result.memberPassword = '';
      return result.toJSON();
    } catch (err) {
      console.error('Error, model:signup', err);
      throw new Errors(HttpCode.BAD_REQUEST, Message.USED_NICK_PHONE);
    }
  }

  public async getAllMembers(member: Client): Promise<Client> {
    const memberId = shapeIntoMongooseObjectId(member._id);
    const result = await this.clientModel
      .findOne({ _id: memberId, memberStatus: ClientStatus.ACTIVE })
      .exec();
    if (!result) throw new Errors(HttpCode.NOT_FOUND, Message.NO_DATA_FOUND);
    return result;
  }

  public async updateMember(
    memmber: Client,
    input: ClientUpdateInput,
  ): Promise<Client> {
    const memberId = shapeIntoMongooseObjectId(memmber._id);
    const result = await this.clientModel
      .findOneAndUpdate({ _id: memberId }, input, { new: true })
      .exec();
    return result;
    if (!result) throw new Errors(HttpCode.NOT_MODIFIED, Message.UPDATE_FAILED);
    return result;
  }

  public async getTopUsers(): Promise<Client[]> {
    const result = await this.clientModel
      .find({ clientStatus: ClientStatus.ACTIVE, memberPoints: { $gt: 1 } })
      .sort({ memberPoints: +1 })
      .limit(4)
      .exec();
    return result;
  }

  public async addClientPoint(member: Client, point: number): Promise<Client> {
    const clientId = shapeIntoMongooseObjectId(member._id);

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

      // const tempResult = new this.memberModel(input);
      // const result = await tempResult.save();

      result.clientPassword = ''; // parol response ga chiqmasin deb tozalanadi
      return result;
    } catch (err) {
      throw new Errors(HttpCode.BAD_REQUEST, Message.CREATE_FAILED); // #call — Errors.ts dan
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
