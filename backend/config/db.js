const mongoose = require('mongoose');

const connectDB = async () => {
  try {
     const connection = await mongoose.connect(process.env.MONGO_URI);
    console.log(`DB connected at: ${connection.connection.host}`);
  } catch (err) {
    console.error(`Failed to connect to DB: ${err.message}`);
    process.exit(1); // 1 means exit with an error code
  }
};

module.exports = connectDB;