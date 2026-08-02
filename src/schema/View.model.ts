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

export default mongoose.model('View', viewSchema);
