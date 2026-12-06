import mongoose from 'mongoose';
export const AUTH_TIMER = 24;

export const MORGAN_FORMAT = ':method :url :response-time [:status] \n';

// Production'da (Nginx + HTTPS ortida) cookie'lar faqat HTTPS orqali yuboriladi.
export const isProduction = () => process.env.NODE_ENV === 'production';

// Client accessToken cookie sozlamalari. httpOnly: false qoldirildi, chunki
// frontend (ContextProvider.tsx) login holatini shu cookie'ni o'qib aniqlaydi.
export const accessTokenCookieOptions = () => ({
  maxAge: AUTH_TIMER * 3600 * 1000,
  httpOnly: false,
  secure: isProduction(),
  sameSite: 'lax' as const,
});

export const shapeIntoMongooseObjectId = (target: any) => {
  return typeof target === 'string'
    ? new mongoose.Types.ObjectId(target)
    : target;
};
