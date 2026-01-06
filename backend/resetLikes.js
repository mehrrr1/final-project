// backend/resetLikes.js
const mongoose = require('mongoose');
require('dotenv').config();

const resetLikes = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // This command removes the old 'likes' number field and adds the empty 'likedBy' array
    const result = await mongoose.connection.collection('books').updateMany(
      {}, 
      { 
        $unset: { likes: "" },        // Remove old field
        $set: { likedBy: [] }         // Add new array field
      }
    );

    console.log(`✅ Updated ${result.modifiedCount} books. Likes system is now reset.`);
    mongoose.connection.close();
  } catch (error) {
    console.error('❌ Error:', error);
  }
};

resetLikes();