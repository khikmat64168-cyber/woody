import mongoose, { Schema } from 'mongoose';
import {
  ProductCategory,
  ProductCollection,
  ProductType,
  ProductVolumeSize,
  ProductStatus,
} from '../libs/enums/product.enum';

const productSchema = new Schema(
  {
    productStatus: {
      type: String,
      enum: ProductStatus,
      default: ProductStatus.PAUSE,
    },

    productCollection: {
      type: String,
      enum: ProductCollection,
      required: true,
    },

    productName: {
      type: String,
      required: true,
    },

    productPrice: {
      type: mongoose.Schema.Types.Decimal128,
      required: true,
    },

    productLeftCount: {
      type: Number,
      required: true,
    },

    productType: {
      type: String,
      enum: ProductType,
      default: '',
    },

    productWeight: {
      type: String,
    },
    productVolume: {
      type: mongoose.Schema.Types.Decimal128,
      required: true,
    },

    productVolumeSize: {
      type: Number,
      enum: ProductVolumeSize,
      default: ProductVolumeSize.SMALL,
    },

    productDesc: {
      type: String,
    },

    productImages: {
      type: [String],
      default: [],
    },

    productViews: {
      type: Number,
      default: 0,
    },

    productCategory: {
      type: String,
      enum: ProductCategory,
      default: ProductCategory.OFFICE,
    },
  },
  { timestamps: true },
);

productSchema.index(
  { productName: 1, productSize: 1, productVolume: 1, productVolumeSize: 1 },
  { unique: true },
);

export default mongoose.model('Product', productSchema);
