// backend/wipeBooks.js
const mongoose = require('mongoose');
require('dotenv').config();

const wipe = async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  await mongoose.connection.collection('books').deleteMany({});
  console.log("Deleted all books. Please add them again.");
  process.exit();
}
wipe();
