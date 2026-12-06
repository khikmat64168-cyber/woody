import { test } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import {
  shapeIntoMongooseObjectId,
  accessTokenCookieOptions,
  isProduction,
} from '../src/libs/types/config';

test('shapeIntoMongooseObjectId: string -> ObjectId', () => {
  const id = '6a77a5988aebfc2f64310ef4';
  const result = shapeIntoMongooseObjectId(id);
  assert.ok(result instanceof mongoose.Types.ObjectId);
  assert.equal(result.toString(), id);
});

test('shapeIntoMongooseObjectId: ObjectId o`zgarishsiz qaytadi', () => {
  const oid = new mongoose.Types.ObjectId();
  assert.equal(shapeIntoMongooseObjectId(oid), oid);
});

test('accessToken cookie: production`da faqat HTTPS (secure)', () => {
  const prev = process.env.NODE_ENV;
  try {
    process.env.NODE_ENV = 'production';
    assert.equal(isProduction(), true);
    assert.equal(accessTokenCookieOptions().secure, true);
    assert.equal(accessTokenCookieOptions().sameSite, 'lax');

    process.env.NODE_ENV = 'development';
    assert.equal(accessTokenCookieOptions().secure, false);
  } finally {
    process.env.NODE_ENV = prev;
  }
});
