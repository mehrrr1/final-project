// backend/fixRentedBy.js
require('dotenv').config();              // <‑‑ add this line first

const mongoose = require('mongoose');
const connectDB = require('./config/db');
const Book = require('./models/Book');

const fixRentedBy = async () => {
  try {
    await connectDB();

    const result = await Book.updateMany(
      { rentedBy: { $type: 'array' } },
      { $set: { rentedBy: null } }
    );

    console.log('Books updated:', result.modifiedCount);
    process.exit(0);
  } catch (err) {
    console.error('Error fixing rentedBy:', err);
    process.exit(1);
  }
};

fixRentedBy();