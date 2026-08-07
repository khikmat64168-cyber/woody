import express from 'express';
import shopController from './controllers/shop.controller';

// import productController from './controllers/product.controller';
// import makeUploader from './libs/types/utils/uploader';

const routerAdmin = express.Router();

/****************** SHOP   ********************/

routerAdmin.get('/', shopController.goHome);

routerAdmin.get('/signUp', shopController.getSignup);
// .post('/signup', makeUploader('members').any(), shopController.processSignup);

routerAdmin
  .get('/login', shopController.getLogin)
  .post('/login', shopController.processLogin);

routerAdmin.get('/logout', shopController.logout);

routerAdmin.get('/check-me', shopController.checkAuthSession);

/** Product   */

routerAdmin.get(
  '/product/all',
  shopController.verifyRestaurant,
  // productController.getAllProducts,
);

routerAdmin.post(
  '/product/create',
  shopController.verifyRestaurant,
  // uploadProductImage.single('productImage'),
  // makeUploader('products').any(),
  // productController.createNewProduct,
);

routerAdmin.post(
  '/product/:id',
  shopController.verifyRestaurant,
  // makeUploader('products').any(),
  // shopController.updateChosenProduct,
);

/** User */
routerAdmin.get(
  '/user/all',
  shopController.verifyRestaurant,
  shopController.getUsers,
);

routerAdmin.post(
  '/user/edit',
  shopController.verifyRestaurant,
  shopController.updateChosenUser,
);

export default routerAdmin;
