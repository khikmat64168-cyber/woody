import mongoose, { Schema } from 'mongoose';
import { OrderStatus } from '../libs/enums/order.enum';

const orderSchema = new Schema(
  {
    orderTotal: { type: Number, required: true },
    orderDelivery: { type: Number, required: true },
    orderStatus: {
      type: String,
      enum: OrderStatus,
      default: OrderStatus.PAUSE,
    },
    clientId: {
      type: Schema.Types.ObjectId,
      required: true,
      ref: 'Client', // bu member schema modelimiz //
    },
  },
  { timestamps: true, collection: 'orders' },
);

// model<any>: servislar qo'lda yozilgan interfeyslarni (Client, Product...) qaytaradi;
// mongoose 6.4+ ning sxemadan chiqargan tiplari ularga mos emas.
export default mongoose.model<any>('Order', orderSchema);
