/**
 * ┌─────────┐
 *  │ PHASE 0 │ ─── KOD KETMA-KETLIK OQIMI
 *  └─────────┘
 *  ─── KOD TAHLILI ──────────────────────────────────────────────────
 *  Bu fayl Member, MemberInput va LoginInput TypeScript
 *  interfacelarini ta'riflaydi. Controller, service va schema
 *  qatlamlari bu tiplardan foydalanadi. PHASE 0 — type safety
 *  ta'minlash uchun barcha qatlamlardan oldin tayyor turadi.
 *  ──────────────────────────────────────────────────────────────────
 */

// If @types/mongodb is not installed, fall back to any to avoid TS errors.
// When @types/mongodb is available, replace this with: import { ObjectId } from 'mongodb';
type ObjectId = any;
import { ClientType, ClientStatus, ClientGender } from '../enums/client.enum';
import { Request } from 'express';
// import { Session } from 'express-session';

// declare module 'express-session' {
//   interface SessionData {
//     client: Client;
//   }
// }

export interface Client {
  // #define — Member.service.ts, restaurant.controller.ts, members.ts da ishlatiladi
  _id: ObjectId;
  clientType: ClientType;
  clientStatus?: ClientStatus;
  clientNick: string;
  clientPhone: string;
  clientPassword?: string;
  clientAddress?: string;
  clientDesc?: string;
  clientImage?: string;
  clientPoints: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface ClientInput {
  // #define — processSignup da req.body tipi sifatida ishlatiladi
  clientType?: ClientType;
  clientStatus?: ClientStatus;
  clientNick: string;
  clientPhone: string;
  clientPassword: string;
  clientAddress?: string;
  clientDesc?: string;
  clientImage?: string;
  clientPoints?: number;
  clientGender: ClientGender;
}

export interface LoginInput {
  // #define — processLogin da req.body tipi sifatida ishlatiladi
  clientNick: string;
  clientPassword: string;
}

export interface ClientUpdateInput {
  _id: ObjectId;

  clientStatus?: ClientStatus;
  clientNick?: string;
  clientPhone?: string;
  clientPassword?: string;
  clientAddress?: string;
  clientDesc?: string;
  clientImage?: string;
}

export interface AdminRequest extends Request {
  // #define — controller larda req tipi sifatida ishlatiladi
  client: Client;
  // session: Session & { client: Client };
  // file: Express.Multer.File;
  // files: Express.Multer.File[];
}

export interface ExtendedRequest extends Request {
  client: Client;
  // file: Express.Multer.File;
  // files: Express.Multer.File[];
}
