import express from 'express';
import uploader from './libs/utils/uploader';
import clientController from './controllers/client.controller';
import productController from './controllers/product.controller';
import orderController from './controllers/order.controller';

const router = express.Router();

/** Client Routes */
router.get('/client/restaurant', clientController.getRestaurant);
router.post('/client/signup', clientController.signup);
router.post('/client/login', clientController.login);

router.post(
  '/client/logout',
  clientController.verifyAuth,
  clientController.logout,
);

router.get(
  '/client/detail',
  clientController.verifyAuth,
  clientController.getClientDetail,
);

router.post(
  '/client/update',
  clientController.verifyAuth,
  uploader('clients').single('clientImage'),
  clientController.updateClient,
);

router.get('/client/top-users', clientController.getTopUsers);

/** Product Routes */
router.get('/product/all', productController.getProducts);
router.get(
  '/product/:id',
  clientController.retrieveAuth,
  productController.getProduct,
);

/** Order Routes */
router.post(
  '/order/create',
  clientController.verifyAuth,
  orderController.createOrder,
);

router.get(
  '/order/all',
  clientController.verifyAuth,
  orderController.getMyOrders,
);

router.post(
  '/order/update',
  clientController.verifyAuth,
  orderController.updateOrder,
);

export default router;
