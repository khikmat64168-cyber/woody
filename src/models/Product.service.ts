import { T } from '../libs/types/common';
import { shapeIntoMongooseObjectId } from '../libs/types/config';
import { ProductStatus } from '../libs/enums/product.enum';
import Errors, { HttpCode, Message } from '../libs/types/Errors';
import {
  Product,
  ProductInput,
  ProductInquery,
  ProductUpdateInput,
} from '../libs/types/product';
import ProductModel from '../schema/Product.model';
import { ObjectId } from 'mongoose';
import ViewService from './View.service';
import { ViewInput } from '../libs/types/view';
import { ViewGroup } from '../libs/enums/views.enum';

class ProductService {
  private readonly productModel;
  public viewService;

  constructor() {
    this.productModel = ProductModel;
    this.viewService = new ViewService();
  }

  public async getProducts(inquery: ProductInquery): Promise<Product[]> {
    console.log('inquery:', inquery);
    const match: T = { productStatus: ProductStatus.PROCESS };
    if (inquery.productCollection)
      match.productCollection = inquery.productCollection;
    if (inquery.search) {
      match.productName = { $regex: inquery.search, $options: 'i' };
    }
    const sort: T =
      inquery.order === 'fproductPrice'
        ? { [inquery.order]: 1 }
        : { [inquery.order]: -1 };

    const result = await this.productModel
      .aggregate([
        { $match: match },
        { $sort: sort },
        { $skip: (inquery.page * 1 - 1) * inquery.limit },
        { $limit: inquery.limit * 1 },
      ])
      .exec();
    if (!result) throw new Errors(HttpCode.NOT_FOUND, Message.NO_DATA_FOUND);
    return result;
  }

  public async getProduct(
    clientId: ObjectId | null,
    id: string,
  ): Promise<void> {
    const productId = shapeIntoMongooseObjectId(id);
    let result = await this.productModel
      .findOne({
        _id: productId,
        productStatus: ProductStatus.PROCESS,
      })
      .exec();
    if (!result) throw new Errors(HttpCode.NOT_FOUND, Message.NO_DATA_FOUND);

    if (clientId) {
      const input: ViewInput = {
        clientId: clientId,
        viewRefId: productId,
        viewGroup: ViewGroup.PRODUCT,
        userId: undefined,
      };
      const existView = await this.viewService.checkViewExistence(input);

      console.log('exist:', existView);
      if (!existView) {
        console.log('PLANNING TO INSERT A NEW VIEW  ');
        await this.viewService.insertClientView(input);
      }

      result = await this.productModel
        .findByIdAndUpdate(
          productId,
          { $inc: { productViews: +1 } },
          { new: true },
        )
        .exec();
    }

    return result;
  }

  public async getAllProducts(): Promise<Product[]> {
    const result = await this.productModel.find().exec();
    if (!result) throw new Errors(HttpCode.NOT_FOUND, Message.NO_DATA_FOUND);

    console.log('result:', result);
    return result;
  }

  public async createNewProduct(input: ProductInput): Promise<Product> {
    try {
      return await this.productModel.create(input);
    } catch (err) {
      console.error('ERROR, model: createNewProduct: ', err);
      throw new Errors(HttpCode.BAD_REQUEST, Message.CREATE_FAILED);
    }
  }

  public async updateChosenProduct(
    id: string,
    input: ProductUpdateInput,
  ): Promise<Product> {
    id = shapeIntoMongooseObjectId(id);
    const result = await this.productModel
      .findOneAndUpdate({ _id: id }, input, { new: true })
      .exec();
    if (!result) throw new Errors(HttpCode.BAD_REQUEST, Message.UPDATE_FAILED);

    console.log('result:', result);
    return result;
  }
}

export default ProductService;
