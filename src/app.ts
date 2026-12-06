import cors from 'cors';
import express from 'express';
import path from 'path';
import mongoose from 'mongoose';
import router from './router';
import routerAdmin from './routerAdmin';
import morgan from 'morgan';
import { MORGAN_FORMAT, isProduction } from './libs/types/config';
import session from 'express-session';
import ConnectMongoDb from 'connect-mongodb-session';
import { T } from './libs/types/common';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
dotenv.config();

// Session'lar imzolanadigan sir. Production'da bo'lmasa server ishga tushmaydi:
// aks holda "undefined" bilan imzolangan cookie'larni har kim soxtalashtira oladi.
const sessionSecret = process.env.SESSION_SECRET;
if (isProduction() && !sessionSecret) {
  throw new Error('SESSION_SECRET is required in production');
}

const MongoDBStore = ConnectMongoDb(session);
const store = new MongoDBStore({
  uri: String(process.env.MONGO_URL),
  collection: 'sessions',
});

/** 1-ENTRANCE **/
const app = express();

app.disable('x-powered-by');
// Nginx ortida: X-Forwarded-Proto orqali HTTPS'ni taniydi (secure cookie uchun shart)
if (isProduction()) app.set('trust proxy', 1);

// Health check — Docker va deploy pipeline (rollback) shu endpoint'ni tekshiradi.
// Session/static'dan oldin turadi, shunda har tekshiruv session yaratmaydi.
app.get('/health', (req, res) => {
  const dbUp = mongoose.connection.readyState === 1;
  res
    .status(dbUp ? 200 : 503)
    .json({ status: dbUp ? 'ok' : 'degraded', db: dbUp ? 'up' : 'down' });
});

app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static('./uploads'));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Production'da frontend shu domendan beriladi (same-origin), shuning uchun CORS
// faqat CORS_ORIGIN da sanalgan manbalarga ochiladi. Dev'da (localhost:3000) ochiq.
const corsOrigins = (process.env.CORS_ORIGIN ?? '')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);
app.use(
  cors({
    credentials: true,
    origin: corsOrigins.length ? corsOrigins : !isProduction(),
  }),
);
app.use(cookieParser());
app.use(morgan(MORGAN_FORMAT));

/** 2-SESSIONS **/
app.use(
  session({
    secret: sessionSecret ?? 'dev-only-insecure-secret',
    cookie: {
      maxAge: 1000 * 3600 * 3, // 3 hours
      httpOnly: true,
      secure: isProduction(),
      sameSite: 'lax',
    },
    store: store,
    resave: true,
    // Faqat login qilinganda session yaratiladi. Aks holda har bir tashrifchi
    // (va bot) Atlas M0 dagi 512 MB joyni session'lar bilan to'ldiradi.
    saveUninitialized: false,
  }),
);

app.use(function (req, res, next) {
  const sessionInstance = req.session as T;
  res.locals.member = sessionInstance.client;
  next();
});

/** 3-VIEWS **/
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

/** 4-ROUTERS **/
app.use('/admin', routerAdmin);
app.use('/', router);

export default app;
