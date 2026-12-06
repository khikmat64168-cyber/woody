import mongoose, { Schema } from 'mongoose';

const orderItemSchema = new Schema(
  {
    itemQuantity: {
      type: Number,
      required: true,
    },

    itemPrice: {
      type: Number,
      required: true,
    },

    orderId: {
      type: Schema.Types.ObjectId,
      ref: 'Order',
    },

    productId: {
      type: Schema.Types.ObjectId,
      ref: 'Product',
    },
  },
  { timestamps: true, collection: 'orderItems' },
);

// model<any>: servislar qo'lda yozilgan interfeyslarni (Client, Product...) qaytaradi;
// mongoose 6.4+ ning sxemadan chiqargan tiplari ularga mos emas.
export default mongoose.model<any>('OrderItem', orderItemSchema);
