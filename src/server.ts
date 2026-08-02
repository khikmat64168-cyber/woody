import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import app from './app';

mongoose
  .connect(process.env.MONGO_URL as string)
  .then((data) => {
    console.log('Connected Succefully with MongoDB');

    const PORT = process.env.PORT ?? 3005;

    app.listen(PORT, function () {
      console.log(`The server is running successfully on port: ${PORT}`);
    });
  })
  .catch((err) => console.log('Database Connection error:', err));
