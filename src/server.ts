import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import app from './app';

// Mongoose 6 dagi joriy xatti-harakat (true) saqlanadi, deprecation ogohlantirishi o'chadi
mongoose.set('strictQuery', true);

mongoose
  .connect(process.env.MONGO_URL as string)
  .then((data) => {
    console.log('Connected Succefully with MongoDB');

    const PORT = process.env.PORT ?? 3005;

    app.listen(PORT, function () {
      console.log(`The server is running successfully on port: ${PORT}`);
    });
  })
  .catch((err) => {
    console.log('Database Connection error:', err);
    // Port ochilmagan holda osilib qolmasin: chiqib ketadi va Docker
    // (restart: unless-stopped) uni qayta ishga tushiradi.
    process.exit(1);
  });
