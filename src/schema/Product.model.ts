import mongoose, { Schema } from 'mongoose';
import {
  ProductCategory,
  ProductCollection,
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

    productWeight: {
      type: String,
    },
    productVolume: {
      type: mongoose.Schema.Types.Decimal128,
      required: true,
    },

    productVolumeSize: {
      type: String,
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

productSchema.pre('save', function (next) {
  const v = parseFloat(this.productVolume?.toString() ?? '0');
  if (v < 1) this.productVolumeSize = ProductVolumeSize.SMALL;
  else if (v <= 2.5) this.productVolumeSize = ProductVolumeSize.AVERAGE;
  else this.productVolumeSize = ProductVolumeSize.BIG;
  next();
});

productSchema.index(
  { productName: 1, productSize: 1, productVolume: 1, productVolumeSize: 1 },
  { unique: true },
);

// model<any>: servislar qo'lda yozilgan interfeyslarni (Client, Product...) qaytaradi;
// mongoose 6.4+ ning sxemadan chiqargan tiplari ularga mos emas.
export default mongoose.model<any>('Product', productSchema);
