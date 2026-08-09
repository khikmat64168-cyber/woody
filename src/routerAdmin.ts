import express from 'express';
import shopController from './controllers/shop.controller';
import productController from './controllers/product.controller';
import makeUploader from './libs/utils/uploader';

const routerAdmin = express.Router();

/****************** SHOP   ********************/

/** Shop / Admin Routes */
routerAdmin.get('/', shopController.goHome);
routerAdmin.get('/signup', shopController.getSignup);
routerAdmin.post(
  '/signup',
  makeUploader('members').array('clientImage', 1),
  shopController.processSignup,
);

routerAdmin.get('/login', shopController.getLogin);
routerAdmin.post('/login', shopController.processLogin);
routerAdmin.get('/logout', shopController.logout);
routerAdmin.get('/check-me', shopController.checkAuthSession);

/** User Management Routes */
routerAdmin.get(
  '/user/all',
  shopController.verifyShop,
  shopController.getUsers,
);
routerAdmin.post(
  '/user/edit',
  shopController.verifyShop,
  shopController.updateChosenUser,
);

/** Product Routes */
routerAdmin.get(
  '/product/all',
  shopController.verifyShop,
  productController.getAllProducts,
);

routerAdmin.post(
  '/product/create',
  shopController.verifyShop,
  makeUploader('products').array('productImages', 5),
  productController.createNewProduct,
);

routerAdmin.post(
  '/product/:id',
  shopController.verifyShop,
  productController.updateChosenProduct,
);

export default routerAdmin;
