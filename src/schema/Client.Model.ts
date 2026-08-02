import mongoose, { Schema } from 'mongoose';
import {
  ClientGender,
  ClientStatus,
  ClientType,
} from '../libs/enums/client.enum';

const clientSchema = new Schema(
  {
    clientType: {
      type: String,
      enum: ClientType,
      default: ClientType.CLIENT,
    },

    clientStatus: {
      type: String,
      enum: ClientStatus,
      default: ClientStatus.ACTIVE,
    },
    clientNick: {
      type: String,
      index: { unique: true, sparse: true },
      required: true,
    },
    clientPhone: {
      type: String,
      index: { unique: true, sparse: true },
      required: true,
    },
    clientPassword: {
      type: String,
      select: false,
      required: true,
    },
    clientImage: { type: String },
    clientPoints: {
      type: Number,
      default: 0,
    },
    clientAddress: {
      type: String,
    },
    clientDesc: { type: String },
    clientGender: {
      type: String,
      enum: ClientGender,
      default: ' ',
    },
    clientBirth: {
      type: Date,
      required: true,
    },
  },
  { timestamps: true },
);

export default mongoose.model('Client', clientSchema);
