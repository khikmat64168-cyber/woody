import mongoose, { Schema } from 'mongoose';
import { ViewGroup } from '../libs/enums/views.enum';

const viewSchema = new Schema(
  {
    viewGroup: {
      type: String,
      enum: ViewGroup,
      required: true,
    },
    clientId: {
      type: Schema.Types.ObjectId,
      required: true,
      ref: 'Member',
    },

    viewRefId: {
      type: Schema.Types.ObjectId,
      required: true,
    },
  },
  { timestamps: true },
);

// model<any>: servislar qo'lda yozilgan interfeyslarni (Client, Product...) qaytaradi;
// mongoose 6.4+ ning sxemadan chiqargan tiplari ularga mos emas.
export default mongoose.model<any>('View', viewSchema);
