import { ObjectId } from 'mongoose';
import { ViewGroup } from '../enums/views.enum';

export interface View {
  _id: ObjectId;
  viewGroup: ViewGroup;
  clientId: ObjectId;
  viewRefId: ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export interface ViewInput {
  userId: unknown;
  clientId: ObjectId;
  viewRefId: ObjectId;
  viewGroup: ViewGroup;
}
