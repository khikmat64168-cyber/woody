import { ObjectId } from 'mongoose';
import { ProductCollection, ProductStatus } from '../enums/product.enum';
import { ProductCategory, ProductVolumeSize } from '../enums/product.enum';

export interface Product {
  _id: ObjectId;
  productStatus: ProductStatus;
  productCollection: ProductCollection;
  productName: string;
  productPrice: number;
  productLeftCount: number;
  productVolume: number;
  productCategory: ProductCategory;
  productVolumeSize: ProductVolumeSize;
  productDesc?: string;
  productImages: string[];
  productViews: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface ProductInquery {
  order: string;
  page: number;
  limit: number;
  productCollection?: ProductCollection;
  search?: string;
}

export interface ProductInput {
  productStatus: ProductStatus;
  productCollection: ProductCollection;
  productName: string;
  productPrice: number;
  productLeftCount: number;
  productVolume: number;
  productCategory: ProductCategory;
  productVolumeSize?: ProductVolumeSize;
  productDesc?: string;
  productImages?: string[];
  productViews?: number;
}

export interface ProductUpdateInput {
  _id: ObjectId;
  productStatus?: ProductStatus;
  productCollection?: ProductCollection;
  productName?: string;
  productPrice?: number;
  productLeftCount?: number;
  productCategory: ProductCategory;
  productVolumeSize: ProductVolumeSize;
  productDesc?: string;
  productImages?: string[];
  productViews?: number;
}
